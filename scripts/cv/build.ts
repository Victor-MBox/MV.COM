/**
 * `npm run cv:en` — английское CV в public/victor-matsakov-cv-en.pdf (docs/en-version-plan.md §7, этап 5). Запуск —
 * vite-node (как legal:hash): данные проектов импортируют картинки и видео, обычный Node их не прочтёт.
 *
 * 1. Данные — cvEn (src/data/cv.en.ts) для VITE_SITE_URL из .env.production.
 * 2. HTML — cvHtml (template.ts) с @font-face шрифтов сайта. CSS Google Fonts запрашивается с User-Agent старого
 *    Chrome: тогда Google отдаёт статические начертания (по файлу на вес), а не переменный шрифт — переменный Chrome
 *    встраивает в PDF как Type3 (контуры вместо шрифта: хуже для парсеров резюме и просмотрщиков). Нужна сеть.
 * 3. Печать — системный Chrome по CDP (chrome.ts): дождаться document.fonts.ready, проверить, что загружены все пять
 *    начертаний и ни одна страница не переполнена, Page.printToPDF (A4 из @page, фон, теги и язык документа).
 * 4. Info: Author, Subject и хеш содержания (pdf.ts, инкрементальное обновление) — Title и язык ставит Chrome.
 * 5. Проверка готового файла: страниц столько же, сколько листов в шаблоне (2), язык en, встроены только шрифты сайта
 *    и без Type3, ссылки на месте. Ошибка любой проверки — файл не записывается.
 *
 * CHROME_PATH — другой путь к Chrome; CV_HTML=<файл> — сохранить и HTML (посмотреть в браузере)
 */
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'
import { loadEnv } from 'vite'
import { normalizeSiteUrl } from '../../src/data/meta'
import { CV_EN_PATH } from '../../src/data/cv'
import { cvEn } from '../../src/data/cv.en'
import { cvHtml } from './template'
import { cvHash, readPdf, withInfo } from './pdf'
import { withPage } from './chrome'

const ROOT = fileURLToPath(new URL('../..', import.meta.url))

/** Те же семейства, что в index.html сайта, — только начертания, которые есть в шаблоне */
const FONTS_URL =
	'https://fonts.googleapis.com/css2?family=Geologica:wght@500&family=Golos+Text:wght@400;500&family=JetBrains+Mono:wght@400;500&display=block'
const FACES = ['Geologica 500', 'Golos Text 400', 'Golos Text 500', 'JetBrains Mono 400', 'JetBrains Mono 500']
/** Имена шрифтов в PDF (без префикса подмножества): у Geologica внутреннее семейство — «Geologica Thin Roman» */
const PDF_FONT = /^(Geologica\w*-Medium|GolosText-(Regular|Medium)|JetBrainsMono-(Regular|Medium))$/
/** Chrome 55 не знает переменных шрифтов — Google отдаёт ему статические начертания */
const STATIC_FONTS_UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/55.0.2883.87 Safari/537.36'

async function fontCss() {
	const res = await fetch(FONTS_URL, { headers: { 'User-Agent': STATIC_FONTS_UA } })
	if (!res.ok) throw new Error(`Google Fonts: ${res.status} — нужна сеть`)
	const css = await res.text()
	// Статические начертания — у каждого веса свой файл; у переменного шрифта все веса ссылаются на один
	const files = new Map<string, Set<string>>()
	for (const m of css.matchAll(/font-family: '([^']+)';\s*font-style: normal;\s*font-weight: (\d+);[^}]*?url\(([^)]+)\)/g)) {
		if (!files.has(m[1])) files.set(m[1], new Set())
		files.get(m[1])!.add(`${m[2]} ${m[3]}`)
	}
	const urls = [...files.values()].flatMap(set => [...set].map(s => s.split(' ')[1]))
	if (!files.size || new Set(urls).size !== urls.length) throw new Error('Google Fonts отдал не статические начертания')
	return css
}

/** Месяц сборки для подвала: «December 2026» */
const buildMonth = () => new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric' }).format(new Date())

async function main() {
	const siteUrl = normalizeSiteUrl(loadEnv('production', ROOT, 'VITE_').VITE_SITE_URL)
	if (!siteUrl) throw new Error('VITE_SITE_URL не задан в .env.production — ссылкам CV нужен публичный адрес')
	const cv = cvEn(siteUrl)
	const html = cvHtml(cv, { month: buildMonth(), fontCss: await fontCss() })
	if (process.env.CV_HTML) writeFileSync(process.env.CV_HTML, html)

	const dir = mkdtempSync(path.join(tmpdir(), 'mvcom-cv-html-'))
	const file = path.join(dir, 'cv.html')
	writeFileSync(file, html)
	try {
		const { raw, layout } = await withPage(async page => {
			await page.send('Page.enable')
			const loaded = page.once('Page.loadEventFired')
			await page.send('Page.navigate', { url: pathToFileURL(file).href })
			await loaded
			const faces = await page.evaluate<string[]>(
				`document.fonts.ready.then(() => [...document.fonts].filter(f => f.status === 'loaded').map(f => f.family.replace(/"/g, '') + ' ' + f.weight))`
			)
			const missing = FACES.filter(f => !faces.includes(f))
			if (missing.length) throw new Error(`Шрифты не загрузились: ${missing.join(', ')}`)
			// Свободное место внизу каждого листа (мм); отрицательное — текст не влез. Строки без переноса (заголовок
			// проекта со ссылкой, контакты) не должны вылезать вбок
			const layout = await page.evaluate<{ free: number; over: number; wide: string[] }[]>(`[...document.querySelectorAll('.sheet__body')].map(b => {
				const mm = 96 / 25.4
				const bottom = Math.max(...[...b.children].map(c => c.getBoundingClientRect().bottom))
				const wide = [...b.querySelectorAll('*')]
					.filter(el => getComputedStyle(el).display !== 'inline' && el.scrollWidth > el.clientWidth + 1)
					.map(el => el.className + ': ' + el.textContent.trim().slice(0, 40))
				return { free: Math.round((b.getBoundingClientRect().bottom - bottom) / mm), over: b.scrollHeight - b.clientHeight, wide }
			})`)
			const over = layout.findIndex(s => s.over > 0 || s.free < 0)
			if (over >= 0) throw new Error(`Текст не влезает в страницу ${over + 1} — сократите текст или поправьте шаблон`)
			const wide = layout.flatMap(s => s.wide)
			if (wide.length) throw new Error(`Строка шире страницы: ${wide.join('; ')}`)
			const { data } = await page.send<{ data: string }>('Page.printToPDF', {
				printBackground: true,
				preferCSSPageSize: true,
				generateTaggedPDF: true,
				displayHeaderFooter: false,
			})
			return { raw: Buffer.from(data, 'base64'), layout }
		})

		const pdf = withInfo(raw, { Author: cv.meta.author, Subject: cv.meta.subject, MVCvContent: cvHash(cv) })
		const info = readPdf(pdf)
		const problems = [
			info.pages !== layout.length && `страниц ${info.pages}, а листов ${layout.length}`,
			info.lang !== cv.meta.lang && `язык документа «${info.lang}»`,
			info.info.Title !== cv.meta.title && `Title «${info.info.Title}»`,
			info.fonts.some(f => f.subtype === 'Type3') && 'шрифт Type3',
			...info.fonts.filter(f => !PDF_FONT.test(f.name)).map(f => `чужой шрифт ${f.name}`),
			...[...cv.contacts.map(c => c.href), ...cv.projects.map(p => p.href)].filter(h => !info.uris.includes(h)).map(h => `нет ссылки ${h}`),
		].filter(Boolean)
		if (problems.length) throw new Error(`PDF не прошёл проверку: ${problems.join('; ')}`)

		const out = path.join(ROOT, 'public', CV_EN_PATH.slice(1))
		writeFileSync(out, pdf)
		console.log(`${path.relative(ROOT, out)} — ${info.pages} стр., ${(pdf.length / 1024).toFixed(0)} КБ`)
		console.log(`свободно внизу страниц, мм: ${layout.map(s => s.free).join(' / ')}`)
		console.log(`шрифты: ${[...new Set(info.fonts.map(f => f.name))].join(', ')}`)
	} finally {
		rmSync(dir, { recursive: true, force: true })
	}
}

main().catch(error => {
	console.error(error instanceof Error ? error.message : error)
	process.exit(1)
})
