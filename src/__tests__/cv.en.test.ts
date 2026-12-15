import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CV_EN_PATH } from '../data/cv'
import type { CvContent } from '../data/cv'
import { bareUrl, cvEn, factLabel } from '../data/cv.en'
import { EXPERIENCE_EN, STACK_GROUPS_EN, formatPeriodEn } from '../data/experience.en'
import { HOME_EN } from '../data/home.en'
import { ABOUT_EN } from '../data/about.en'
import { DIRECT_EN } from '../data/contacts.en'
import { CONTACT_LINKS } from '../data/contacts'
import { EN_PAGES } from '../data/enPages'
import { PROJECTS } from '../data/projects'
import { PROJECT_COPY_EN } from '../data/projects.en'
import { formatStat } from '../components/stat/formatStat'
import { cvHash, pdfString, pdfStrings, readPdf, withInfo } from '../../scripts/cv/pdf'
import { cvHtml } from '../../scripts/cv/template'

const ROOT = new URL('../../', import.meta.url)
/** Ссылки CV собираются от VITE_SITE_URL из .env.production — тот же адрес берёт сборка (scripts/cv/build.ts) */
const SITE = /^VITE_SITE_URL=(.+)$/m.exec(readFileSync(new URL('.env.production', ROOT), 'utf8'))?.[1].trim() ?? ''
const CV = cvEn(SITE)
const PDF = readFileSync(new URL(`public${CV_EN_PATH}`, ROOT))

/** Видимый текст CV без образования (TODO владельца: в названии школы — город и «Bank of Russia») */
function cvText(cv: CvContent) {
	return [
		cv.meta.title,
		cv.meta.subject,
		cv.name,
		cv.role,
		cv.stack,
		...cv.contacts.flatMap(c => [c.label, c.text]),
		cv.format,
		cv.summary,
		...Object.values(cv.labels),
		...cv.projects.flatMap(p => [p.title, p.kind, p.line, p.role, p.linkText, ...p.facts.flatMap(f => [f.value, f.label]), ...p.stack]),
		...cv.experience.flatMap(e => [e.company, e.role, e.period, ...e.details]),
		...cv.stackGroups.flatMap(g => [g.title, ...g.items]),
		...cv.languages.flatMap(l => [l.label, l.value]),
		cv.async.title,
		cv.async.text,
	].join('\n')
}

/** Числа текста: «17,000+», «300–800», «3»; «1» в «1C-Bitrix» — не число */
const numbers = (text: string) => text.match(/(?<![\w.])\d[\d,]*(?:–\d[\d,]*)?\+?(?!\w)/g) ?? []

describe('CV: данные сайта, без второй копии текстов (решения владельца 14.12.2026)', () => {
	it('опыт — EXPERIENCE_EN: те же места, роли и пункты, периоды — formatPeriodEn', () => {
		expect(CV.experience.map(e => e.company)).toEqual(EXPERIENCE_EN.map(e => e.title))
		expect(CV.experience.map(e => e.role)).toEqual(EXPERIENCE_EN.map(e => e.role))
		expect(CV.experience.map(e => e.period)).toEqual(EXPERIENCE_EN.map(formatPeriodEn))
		CV.experience.forEach((e, i) => expect(e.details).toBe(EXPERIENCE_EN[i].details))
	})

	it('технологии, языки и формат работы — те же строки, что на /en/about и главной /en', () => {
		expect(CV.stackGroups).toEqual(STACK_GROUPS_EN.map(g => ({ title: g.title, items: g.items })))
		expect(CV.languages).toBe(HOME_EN.format?.languages)
		expect(CV.languages).toBe(ABOUT_EN.languages)
		expect(CV.languages.map(l => `${l.label}: ${l.value}`)).toEqual([
			'Russian: native',
			'English: basic — technical documentation and written communication',
		])
		expect(CV.format).toBe(HOME_EN.format?.items[0].text)
		expect(CV.async).toBe(HOME_EN.format?.items[1])
		expect(`${CV.role} · ${CV.stack}`).toBe(ABOUT_EN.intro.role)
		expect(CV.name).toBe(ABOUT_EN.intro.title)
	})

	it('контакты: почта, Telegram, LinkedIn, GitHub и сайт /en — без WhatsApp и телефона', () => {
		expect(CV.contacts.map(c => c.label)).toEqual(['Email', 'Telegram', 'LinkedIn', 'GitHub', 'Website'])
		const direct = Object.fromEntries(DIRECT_EN.channels.map(c => [c.key, c]))
		expect(CV.contacts[0]).toMatchObject({ text: direct.email.value, href: direct.email.href })
		expect(CV.contacts[1]).toMatchObject({ text: direct.telegram.value, href: direct.telegram.href })
		expect(CV.contacts[2].href).toBe(direct.linkedin.href)
		expect(CV.contacts[3].href).toBe(CONTACT_LINKS.github)
		expect(CV.contacts[4].href).toBe(`${SITE}/en`)
		expect(CV.contacts.map(c => c.href).join(' ')).not.toMatch(/wa\.me|tel:|max\.ru/)
	})

	it('проекты — четыре английских кейса: тексты PROJECT_COPY_EN, ссылка на страницу кейса в /en', () => {
		expect(CV.projects.map(p => p.slug)).toEqual(['norandoms', 'zhk-neschastye', 'abr-pravo', 'xhuman'])
		for (const p of CV.projects) {
			const copy = PROJECT_COPY_EN[p.slug]
			expect(p).toMatchObject({ title: copy.title, kind: copy.kind, line: copy.line, role: copy.role, stack: copy.stack })
			expect(EN_PAGES).toContain(`/portfolio/${p.slug}`)
			expect(p.href).toBe(`${SITE}/en/portfolio/${p.slug}`)
			expect(p.linkText).toBe(bareUrl(p.href))
		}
		// Роль в «ЖК Несчастье» — по готовому дизайну, как в кейсе, без усилений (code.md §12)
		expect(CV.projects[1].role).toMatch(/from Figma designs/)
		expect(cvText(CV)).not.toMatch(/single-handed|alone|on my own/i)
	})
})

describe('CV: тексты (американский английский, стиль резюме)', () => {
	const text = cvText(CV)

	it('без кириллицы, рублей и машинописных апострофов', () => {
		expect(text + CV.education).not.toMatch(/[А-Яа-яЁё]/)
		expect(text + CV.education).not.toMatch(/₽|\brub/i)
		expect(text + CV.education).not.toMatch(/\w'\w/)
	})

	it('без возраста, гражданства, города, телефона, «с 2018 года», процентов, Senior / Lead и стоп-слов', () => {
		expect(text).not.toMatch(/\bage\b|years old|\bborn\b|citizen|nationality|relocat/i)
		expect(text).not.toMatch(/Tbilisi|Georgia|Moscow|Omsk|Russia\b|GMT|UTC/)
		expect(text).not.toMatch(/\+7|995|394|phone|WhatsApp/i)
		expect(text).not.toMatch(/2018|since \d{4}/i)
		expect(text).not.toMatch(/%/)
		expect(text).not.toMatch(/\b(Senior|Lead|Junior|Middle)\b/)
		expect(text).not.toMatch(/\b(unique|innovative|seamless|cutting-edge|passionate|turnkey)\b/i)
	})

	it('без «I» и «my»: summary и пункты — без местоимений', () => {
		expect(text).not.toMatch(/\bI\b|\bI’(m|ve|d|ll)\b|\bmy\b|\bme\b/)
	})

	it('пункты опыта — с глагола: у текущей работы в настоящем времени, у прежних — в прошедшем', () => {
		const past = /^([A-Z][a-z]+ed|Built|Set|Made|Ran|Wrote|Led|Did|Took|Kept)\b/
		for (const job of EXPERIENCE_EN) {
			for (const d of job.details) {
				if (job.to) {
					expect(d, d).toMatch(past)
				} else {
					expect(d, d).toMatch(/^[A-Z][a-z]+\b/)
					expect(d, d).not.toMatch(past)
				}
			}
		}
	})

	it('summary — 2–3 строки (до 300 знаков) без чисел', () => {
		expect(CV.summary.length).toBeLessThanOrEqual(300)
		expect(numbers(CV.summary)).toEqual([])
	})

	it('числа проектов — только из данных проектов: показатели — значения `metrics`, без повторов', () => {
		for (const p of CV.projects) {
			const source = PROJECTS.find(x => x.slug === p.slug)!
			const allowed = new Set([
				...source.metrics.map(m => `${m.prefix ?? ''}${formatStat(m.value, 'en')}${m.suffix ?? ''}`),
				...numbers(JSON.stringify(PROJECT_COPY_EN[p.slug])),
			])
			const own = numbers([p.title, p.kind, p.line, p.role, ...p.facts.flatMap(f => [f.value, f.label]), ...p.stack].join('\n'))
			for (const n of own) expect(allowed, `${p.slug}: ${n}`).toContain(n)
			for (const f of p.facts) {
				const m = source.metrics.find(x => `${x.prefix ?? ''}${formatStat(x.value, 'en')}${x.suffix ?? ''}` === f.value)
				expect(m, `${p.slug}: ${f.value}`).toBeTruthy()
				expect(m?.hidden).toBeUndefined()
			}
		}
		const values = CV.projects.flatMap(p => p.facts.map(f => f.value))
		expect(new Set(values).size).toBe(values.length)
	})

	it('подпись показателя после числа — со строчной, имена собственные — как есть', () => {
		expect(factLabel('Visitors a day')).toBe('visitors a day')
		expect(factLabel('Sign-ups a day with no ads')).toBe('sign-ups a day with no ads')
		expect(factLabel('Google PageSpeed score')).toBe('Google PageSpeed score')
		expect(factLabel('ScrollTrigger scenes on a single page')).toBe('ScrollTrigger scenes on a single page')
		expect(factLabel('screen states from Figma designs')).toBe('screen states from Figma designs')
		expect(bareUrl('https://www.linkedin.com/in/x')).toBe('linkedin.com/in/x')
	})
})

describe('CV: шаблон', () => {
	const html = cvHtml(CV, { month: 'December 2026' })

	it('две страницы A4, язык и заголовок документа, подвал с месяцем и номером страницы', () => {
		expect(html).toContain('<html lang="en">')
		expect(html).toContain('<title>Victor Matsakov — CV</title>')
		expect(html.match(/<div class="sheet">/g)).toHaveLength(2)
		expect(html).toContain('size: A4')
		expect(html).toMatch(/December 2026[^]*1 \/ 2[^]*December 2026[^]*2 \/ 2/)
	})

	it('каждая ссылка — настоящий адрес; стрелок нет (в наборах шрифтов сайта их нет — был бы системный шрифт)', () => {
		for (const href of [...CV.contacts.map(c => c.href), ...CV.projects.map(p => p.href)]) expect(html).toContain(`href="${href}"`)
		expect(html).not.toMatch(/[↗→←↑↓■•]/)
	})

	it('текст экранируется', () => {
		expect(cvHtml({ ...CV, name: 'A & <B> "C"' }, { month: 'X' })).toContain('A &amp; &lt;B&gt; &quot;C&quot;')
	})
})

describe('CV: PDF в public/ (npm run cv:en)', () => {
	const pdf = readPdf(PDF)

	it('собран из текущих данных — иначе пересобрать: npm run cv:en', () => {
		expect(pdf.info.MVCvContent, 'PDF устарел: npm run cv:en').toBe(cvHash(CV))
	})

	it('не больше двух страниц A4', () => {
		expect(pdf.pages).toBeGreaterThan(0)
		expect(pdf.pages).toBeLessThanOrEqual(2)
		const boxes = [...PDF.toString('latin1').matchAll(/\/MediaBox\s*\[0 0 ([\d.]+) ([\d.]+)\]/g)]
		expect(boxes).toHaveLength(pdf.pages)
		for (const [, w, h] of boxes) expect([Math.round(Number(w)), Math.round(Number(h))]).toEqual([595, 842])
	})

	it('метаданные: Title, Author, Subject и язык en', () => {
		expect(pdf.info).toMatchObject({ Title: 'Victor Matsakov — CV', Author: 'Victor Matsakov', Subject: CV.meta.subject })
		expect(pdf.lang).toBe('en')
	})

	it('встроены только шрифты сайта, TrueType, без Type3 и системной подмены', () => {
		const names = new Set(pdf.fonts.map(f => f.name))
		expect([...names].sort()).toEqual([
			'GeologicaThinRoman-Medium',
			'GolosText-Medium',
			'GolosText-Regular',
			'JetBrainsMono-Medium',
			'JetBrainsMono-Regular',
		])
		expect(pdf.fonts.filter(f => f.subtype === 'Type3')).toEqual([])
	})

	it('ссылки кликабельные: контакты и кейсы, других нет', () => {
		expect([...pdf.uris].sort()).toEqual([...CV.contacts.map(c => c.href), ...CV.projects.map(p => p.href)].sort())
	})
})

describe('CV: чтение и дописка PDF (scripts/cv/pdf.ts)', () => {
	it('строки PDF: ASCII — литерал с экранированием, остальное — UTF-16BE', () => {
		expect(pdfString('Victor')).toBe('(Victor)')
		expect(pdfString('a (b) \\')).toBe('(a \\(b\\) \\\\)')
		expect(pdfString('— CV')).toBe('<FEFF2014002000430056>')
		expect(pdfStrings(`<</A ${pdfString('a (b) \\')} /B ${pdfString('— CV')} /C (x\\051y)>>`)).toEqual({ A: 'a (b) \\', B: '— CV', C: 'x)y' })
	})

	it('дописка Info: новые ключи видны, прежние и страницы на месте; занятый ключ — ошибка', () => {
		const next = readPdf(withInfo(PDF, { Keywords: 'CV, full-stack' }))
		expect(next.info).toMatchObject({ Keywords: 'CV, full-stack', Title: 'Victor Matsakov — CV', Author: 'Victor Matsakov' })
		expect(next.pages).toBe(readPdf(PDF).pages)
		expect(() => withInfo(PDF, { Author: 'X' })).toThrow(/Author/)
	})
})
