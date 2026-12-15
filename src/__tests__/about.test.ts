import { existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { describe, expect, it } from 'vitest'
import { EXPERIENCE, STACK_COPY, STACK_GROUPS, formatPeriod } from '../data/experience'
import { ABOUT, ABOUT_AREAS, ABOUT_INTRO, ABOUT_TEAMS } from '../data/about'
import type { AboutContent } from '../data/about'
import { ABOUT_EN } from '../data/about.en'
import { formatPeriodEn } from '../data/experience.en'
import { SITE_META } from '../data/meta'
import { CV_EN_PATH } from '../data/cv'

/** Все видимые тексты набора «Обо мне» одной строкой */
function aboutText(a: AboutContent) {
	return [
		a.intro.label,
		a.intro.title,
		a.intro.role,
		a.intro.text,
		a.intro.resume?.label ?? '',
		a.intro.contact ?? '',
		a.intro.works.label,
		a.intro.photoAlt,
		...Object.values(a.sections).flatMap(s => [s.label, s.title.text]),
		...a.areas.flatMap(x => [x.title, x.text]),
		...a.experience.flatMap(e => [e.title, e.role, a.period(e), ...e.details]),
		a.stack.lead,
		a.stack.also,
		...a.stack.groups.flatMap(g => [g.title, ...g.items]),
		a.teams.text,
		a.teams.cta,
		a.teams.github,
		a.teams.agencies.label,
		...(a.languages ?? []).flatMap(l => [l.label, l.value]),
	].join('\n')
}

describe('«Обо мне»: опыт по резюме (ТЗ от 21.10.2026)', () => {
	it('периоды: обратная хронология, без длительностей, «настоящее время» — только у текущей работы', () => {
		expect(EXPERIENCE.map(e => e.title)).toEqual(['Logicode', 'Grids', 'Мульти Бокс', 'Разработка сайтов на WordPress'])
		EXPERIENCE.forEach((e, i) => {
			if (e.to) expect(e.from < e.to).toBe(true)
			if (i > 0) expect(e.from < EXPERIENCE[i - 1].from).toBe(true)
			if (i > 0) expect(e.to).toBeTruthy()
		})
		expect(EXPERIENCE.map(formatPeriod)).toEqual([
			'Март 2025 — настоящее время',
			'Июль 2024 — март 2025',
			'Сентябрь 2022 — июль 2024',
			'Декабрь 2019 — сентябрь 2022',
		])
	})

	it('нет снятых шаблонных утверждений и неподтверждённых технологий', () => {
		const text = [
			...Object.values(ABOUT_INTRO).map(v => (typeof v === 'string' ? v : v.label)),
			...ABOUT_AREAS.flatMap(a => [a.title, a.text]),
			...EXPERIENCE.flatMap(e => [e.title, e.role, ...e.details]),
			...STACK_GROUPS.flatMap(g => [g.title, ...g.items]),
			...Object.values(STACK_COPY),
			ABOUT_TEAMS.text,
		].join('\n')
		expect(text).not.toMatch(/Senior|Lead|ментор|руководител|основател|фриланс|2017|2018|\d\s?%|\d+\+/i)
		expect(text).not.toMatch(/PostgreSQL|Redis|TypeScript|Alpine|Vite|Framer|WooCommerce|CI\/CD|amoCRM|Битрикс24|Reverb|Steam/)
		expect(text).not.toMatch(/NoRandoms/) // проекты — в портфолио, в представлении продукт отдельно не выделяется
	})

	it('мета — тексты ТЗ', () => {
		expect(SITE_META.about.title).toBe('Виктор Мацаков — веб-разработчик PHP, Laravel и React')
		expect(SITE_META.about.description).toMatch(/^Виктор Мацаков — full-stack разработчик\./)
	})

	it('ссылка на резюме — только на существующий PDF в public/', () => {
		const { href } = ABOUT_INTRO.resume
		expect(href).toMatch(/^\/[\w.-]+\.pdf$/)
		expect(existsSync(resolve(process.cwd(), 'public', href.slice(1)))).toBe(true)
	})
})

describe('«Обо мне» по-английски (14.12.2026)', () => {
	it('русский набор — те же константы, что раньше: страница не изменилась', () => {
		expect(ABOUT.intro).toBe(ABOUT_INTRO)
		expect(ABOUT.experience).toBe(EXPERIENCE)
		expect(ABOUT.teams).toBe(ABOUT_TEAMS)
		expect(ABOUT.stack.groups).toBe(STACK_GROUPS)
		expect(ABOUT.languages).toBeUndefined()
	})

	it('те же места, даты, группы и технологии, что в русской версии', () => {
		expect(ABOUT_EN.experience.map(e => [e.from, e.to])).toEqual(EXPERIENCE.map(e => [e.from, e.to]))
		expect(ABOUT_EN.experience.map(e => e.details.length)).toEqual(EXPERIENCE.map(e => e.details.length))
		expect(ABOUT_EN.experience.slice(0, 2).map(e => e.title)).toEqual(['Logicode', 'Grids'])
		expect(ABOUT_EN.stack.groups.map(g => g.items.length)).toEqual(STACK_GROUPS.map(g => g.items.length))
		// Латиница вместо кириллицы — только у 1С-Битрикс
		const ru = STACK_GROUPS.flatMap(g => g.items).map(i => i.replace('1С-Битрикс', '1C-Bitrix'))
		expect(ABOUT_EN.stack.groups.flatMap(g => g.items)).toEqual(ru)
		expect(ABOUT_EN.areas).toHaveLength(ABOUT_AREAS.length)
	})

	it('периоды по-английски: месяц словом, «present» у текущей работы', () => {
		expect(ABOUT_EN.experience.map(formatPeriodEn)).toEqual([
			'March 2025 – present',
			'July 2024 – March 2025',
			'September 2022 – July 2024',
			'December 2019 – September 2022',
		])
	})

	it('без кириллицы, рублей и машинописных апострофов; без снятых утверждений и неподтверждённых технологий', () => {
		const text = aboutText(ABOUT_EN)
		expect(text).not.toMatch(/[А-Яа-яЁё]/)
		expect(text).not.toMatch(/₽|rub/i)
		expect(text).not.toMatch(/\w'\w/)
		expect(text).not.toMatch(/Senior|Lead|mentor|founder|freelanc|2017|2018|\d\s?%|\d+\+|since \d/i)
		expect(text).not.toMatch(/PostgreSQL|Redis|TypeScript|Alpine|Vite|Framer|WooCommerce|CI\/CD|amoCRM|Bitrix24|Reverb|Steam/)
		expect(text).not.toMatch(/NoRandoms/)
		// Ни возраста, ни гражданства, ни города (content.md §5.4, решение владельца от 20.10.2026)
		expect(text).not.toMatch(/\bage\b|years old|citizen|Tbilisi|Georgia|Moscow|Russia\b|GMT/i)
	})

	it('уровень языков — честно; первая кнопка — английское CV вместо окна связи (этап 5, решение владельца 14.12.2026)', () => {
		expect(ABOUT_EN.languages?.map(l => `${l.label}: ${l.value}`)).toEqual([
			'Russian: native',
			'English: basic — technical documentation and written communication',
		])
		expect(ABOUT_EN.intro.resume).toEqual({ label: 'View CV', href: CV_EN_PATH })
		expect(ABOUT_EN.intro.contact).toBeUndefined()
		// Русское резюме — прежний файл владельца, у версий свои PDF
		expect(ABOUT_INTRO.resume.href).toBe('/victor-matsakov-resume.pdf')
		expect(ABOUT_EN.intro.resume?.href).not.toBe(ABOUT_INTRO.resume.href)
	})

	it('английское CV — существующий PDF в public/', () => {
		const href = ABOUT_EN.intro.resume?.href ?? ''
		expect(href).toMatch(/^\/[\w.-]+\.pdf$/)
		expect(existsSync(resolve(process.cwd(), 'public', href.slice(1)))).toBe(true)
	})
})
