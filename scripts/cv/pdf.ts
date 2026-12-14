import { createHash } from 'node:crypto'
import type { CvContent } from '../../src/data/cv'

/**
 * Чтение и дописка PDF, который печатает Chrome (Skia/PDF): объекты без сжатия, таблица xref, сжаты только потоки.
 * Без зависимостей — сборке CV (build.ts) и тесту (cv.en.test.ts) хватает словарей: Info, каталог, шрифты, ссылки,
 * страницы. Chrome пишет в Info только Title, Creator, Producer и даты, а язык — в каталог (печать с generateTaggedPDF);
 * автора и хеш содержания сборка дописывает инкрементальным обновлением — новая версия объекта Info в конце файла,
 * прежние байты не трогаются
 */

/** Хеш содержания CV: записывается в PDF (Info → MVCvContent), тест сверяет его с данными — PDF не устарел */
export const cvHash = (cv: CvContent) => createHash('sha256').update(JSON.stringify(cv)).digest('hex')

const latin1 = (pdf: Uint8Array) => Buffer.from(pdf.buffer, pdf.byteOffset, pdf.byteLength).toString('latin1')

/** Строка PDF: ASCII — литерал в скобках, остальное — UTF-16BE с BOM в hex (как Title у Chrome) */
export function pdfString(s: string) {
	if (/^[\x20-\x7e]*$/.test(s)) return `(${s.replace(/[\\()]/g, m => `\\${m}`)})`
	let hex = 'FEFF'
	for (let i = 0; i < s.length; i++) hex += s.charCodeAt(i).toString(16).padStart(4, '0').toUpperCase()
	return `<${hex}>`
}

/** Байты строки PDF → текст: с BOM FE FF — UTF-16BE, иначе latin1 (PDFDocEncoding в пределах ASCII совпадает) */
function decodeBytes(bytes: number[]) {
	if (bytes[0] === 0xfe && bytes[1] === 0xff) {
		let out = ''
		for (let i = 2; i + 1 < bytes.length; i += 2) out += String.fromCharCode((bytes[i] << 8) | bytes[i + 1])
		return out
	}
	return String.fromCharCode(...bytes)
}

const ESCAPES: Record<string, number> = { n: 10, r: 13, t: 9, b: 8, f: 12 }

/** Литерал `( … )` с позиции `start` (на открывающей скобке): вложенные скобки и экранирование. Возвращает текст и конец */
function readLiteral(s: string, start: number): [string, number] {
	const bytes: number[] = []
	let depth = 0
	for (let i = start; i < s.length; i++) {
		const ch = s[i]
		if (ch === '\\') {
			const next = s[++i]
			if (/[0-7]/.test(next)) {
				let oct = next
				while (oct.length < 3 && /[0-7]/.test(s[i + 1])) oct += s[++i]
				bytes.push(parseInt(oct, 8) & 0xff)
			} else if (next === '\r' || next === '\n') {
				if (next === '\r' && s[i + 1] === '\n') i++
			} else bytes.push(ESCAPES[next] ?? next.charCodeAt(0))
			continue
		}
		if (ch === '(') {
			if (depth++ === 0) continue
		} else if (ch === ')') {
			if (--depth === 0) return [decodeBytes(bytes), i + 1]
		}
		bytes.push(ch.charCodeAt(0))
	}
	throw new Error('PDF: незакрытая строка')
}

function readHex(s: string, start: number): [string, number] {
	const end = s.indexOf('>', start)
	const hex = s.slice(start + 1, end).replace(/\s+/g, '')
	const bytes = (hex.length % 2 ? hex + '0' : hex).match(/../g)?.map(h => parseInt(h, 16)) ?? []
	return [decodeBytes(bytes), end + 1]
}

/** Строковые значения словаря: /Title (…) и /Title <…> → { Title: '…' } */
export function pdfStrings(dict: string): Record<string, string> {
	const out: Record<string, string> = {}
	const key = /\/([A-Za-z][\w.-]*)\s*([(<])(?!<)/g
	for (let m = key.exec(dict); m; m = key.exec(dict)) {
		const at = m.index + m[0].length - 1
		const [value, end] = m[2] === '(' ? readLiteral(dict, at) : readHex(dict, at)
		out[m[1]] = value
		key.lastIndex = end
	}
	return out
}

/** Последний словарь трейлера (у инкрементального обновления — свой трейлер в конце файла) */
function lastTrailer(s: string) {
	const at = s.lastIndexOf('trailer')
	if (at < 0) throw new Error('PDF: нет трейлера (xref-поток Chrome не пишет — формат изменился?)')
	return s.slice(at, s.indexOf('startxref', at))
}

const ref = (dict: string, key: string) => {
	const m = new RegExp(`/${key}\\s+(\\d+)\\s+0\\s+R`).exec(dict)
	return m ? Number(m[1]) : undefined
}

/** Тело последнего определения объекта n — более поздние обновления перекрывают ранние */
function lastObject(s: string, n: number) {
	let start = -1
	for (const m of s.matchAll(new RegExp(`(?:^|[\\r\\n])${n} 0 obj\\b`, 'g'))) start = m.index + m[0].length
	if (start < 0) return undefined
	return s.slice(start, s.indexOf('endobj', start)).trim()
}

export type PdfSummary = {
	/** Число объектов /Type /Page — страниц документа */
	pages: number
	/** /Lang каталога */
	lang?: string
	info: Record<string, string>
	/** Встроенные шрифты: тип (Type0, TrueType, Type3 …) и имя без префикса подмножества «AAAAAA+» */
	fonts: { subtype: string; name: string }[]
	/** Адреса ссылок /URI */
	uris: string[]
}

export function readPdf(pdf: Uint8Array): PdfSummary {
	const s = latin1(pdf)
	if (!s.startsWith('%PDF-')) throw new Error('Это не PDF')
	const trailer = lastTrailer(s)
	const root = ref(trailer, 'Root')
	const infoRef = ref(trailer, 'Info')
	const catalog = root === undefined ? '' : (lastObject(s, root) ?? '')
	const info = infoRef === undefined ? {} : pdfStrings(lastObject(s, infoRef) ?? '')
	const fonts = new Map<string, { subtype: string; name: string }>()
	for (const m of s.matchAll(/\/Type\s*\/Font\b(?:(?!endobj)[^])*?\/Subtype\s*\/(\w+)/g)) {
		// Имя шрифта — BaseFont словаря (у Type3 его нет — тогда FontName дескриптора)
		const end = s.indexOf('endobj', m.index)
		const body = s.slice(m.index, end)
		const descriptor = ref(body, 'FontDescriptor')
		const name =
			/\/BaseFont\s*\/([^\s/<>[\]()]+)/.exec(body)?.[1] ??
			(descriptor === undefined ? undefined : /\/FontName\s*\/([^\s/<>[\]()]+)/.exec(lastObject(s, descriptor) ?? '')?.[1]) ??
			'?'
		const font = { subtype: m[1], name: name.replace(/^[A-Z]{6}\+/, '') }
		fonts.set(`${font.subtype} ${font.name}`, font)
	}
	const uris: string[] = []
	for (const m of s.matchAll(/\/URI\s*\(/g)) uris.push(readLiteral(s, m.index + m[0].length - 1)[0])
	const lang = /\/Lang\s*\(/.exec(catalog)
	return {
		pages: (s.match(/\/Type\s*\/Page(?![a-zA-Z])/g) ?? []).length,
		lang: lang ? readLiteral(catalog, lang.index + lang[0].length - 1)[0] : undefined,
		info,
		fonts: [...fonts.values()],
		uris,
	}
}

/**
 * Дописать строки в Info инкрементальным обновлением: новая версия объекта Info, своя таблица xref на один объект и
 * трейлер с /Prev на прежнюю. Ключи, которые уже есть в Info, не перезаписываются — ошибка (Chrome их не пишет)
 */
export function withInfo(pdf: Uint8Array, extra: Record<string, string>): Buffer {
	let s = latin1(pdf)
	const trailer = lastTrailer(s)
	const root = ref(trailer, 'Root')
	const infoRef = ref(trailer, 'Info')
	const size = /\/Size\s+(\d+)/.exec(trailer)?.[1]
	const prev = /startxref\s+(\d+)\s+%%EOF\s*$/.exec(s)?.[1]
	if (root === undefined || infoRef === undefined || !size || !prev) throw new Error('PDF: в трейлере нет Root, Info, Size или startxref')
	const dict = lastObject(s, infoRef)
	if (!dict?.startsWith('<<') || !dict.endsWith('>>')) throw new Error('PDF: Info — не словарь')
	const existing = pdfStrings(dict)
	for (const key of Object.keys(extra)) if (key in existing) throw new Error(`PDF: в Info уже есть ${key}`)
	const entries = Object.entries(extra).map(([k, v]) => `/${k} ${pdfString(v)}`)
	if (!s.endsWith('\n')) s += '\n'
	const objAt = s.length
	s += `${infoRef} 0 obj\n${dict.slice(0, -2)}\n${entries.join('\n')}>>\nendobj\n`
	const xrefAt = s.length
	s += `xref\n${infoRef} 1\n${String(objAt).padStart(10, '0')} 00000 n \n`
	s += `trailer\n<</Size ${size}\n/Root ${root} 0 R\n/Info ${infoRef} 0 R\n/Prev ${prev}>>\nstartxref\n${xrefAt}\n%%EOF\n`
	return Buffer.from(s, 'latin1')
}
