import { describe, expect, it } from 'vitest'
import { EN_PAGES } from '../data/enPages'
import { HOME } from '../data/home'
import { HOME_EN } from '../data/home.en'
import { PROJECTS } from '../data/projects'
import { PROJECT_COPY_EN } from '../data/projects.en'
import { DIRECT_EN } from '../data/contacts.en'
import { ABOUT_EN } from '../data/about.en'
import { META_EN } from '../data/meta.en'
import { RU_META } from '../data/meta'
import { UI_RU } from '../i18n/ui.ru'
import { UI_EN } from '../i18n/ui.en'
import { alternatePath, basePath, hasPage, localeOf, localePath, pathIn } from '../i18n/locale'
import { prefersNonRussian } from '../components/languageBanner/bannerStore'

/** Ключи словаря вглубь: 'header.skip', 'caseVideo.units.s' — функции и строки считаются листьями */
function keys(obj: object, prefix = ''): string[] {
	return Object.entries(obj).flatMap(([k, v]) =>
		v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]
	)
}

describe('i18n: адреса версий', () => {
	it('язык — только из адреса: /en и /en/… — английский, остальное — русский', () => {
		expect(localeOf('/en')).toBe('en')
		expect(localeOf('/en/')).toBe('en')
		expect(localeOf('/en/about')).toBe('en')
		expect(localeOf('/en?x=1')).toBe('en')
		expect(localeOf('/')).toBe('ru')
		expect(localeOf('/enterprise')).toBe('ru')
		expect(localeOf('/services/en')).toBe('ru')
	})

	it('basePath и pathIn — взаимно обратны, хвост ?query и #hash сохраняется', () => {
		expect(basePath('/en')).toBe('/')
		expect(basePath('/en/')).toBe('/')
		expect(basePath('/en/about#faq')).toBe('/about#faq')
		expect(basePath('/about')).toBe('/about')
		expect(pathIn('/', 'en')).toBe('/en')
		expect(pathIn('/about#faq', 'en')).toBe('/en/about#faq')
		expect(pathIn('/about', 'ru')).toBe('/about')
		for (const p of ['/', '/about', '/portfolio/norandoms']) expect(basePath(pathIn(p, 'en'))).toBe(p)
	})

	it('ссылки из английской версии: переведённая страница — /en, непереведённая — русская', () => {
		expect(hasPage('/', 'en')).toBe(true)
		expect(hasPage('/about', 'ru')).toBe(true)
		for (const p of ['/services', '/portfolio', '/about', '/contacts']) {
			expect(localePath(p, 'en')).toBe(EN_PAGES.includes(p) ? pathIn(p, 'en') : p)
		}
		expect(localePath('/', 'en')).toBe('/en')
		expect(localePath('/about', 'ru')).toBe('/about')
	})

	it('переключатель: пара страницы, без пары — английская главная; с английской — всегда русская', () => {
		expect(alternatePath('/')).toBe('/en')
		expect(alternatePath('/en')).toBe('/')
		expect(alternatePath('/en/')).toBe('/')
		expect(alternatePath('/services')).toBe('/en')
		expect(alternatePath('/portfolio/norandoms?x=1')).toBe('/en')
		expect(alternatePath('/en/portfolio/norandoms')).toBe('/portfolio/norandoms')
	})

	it('«Обо мне» и контакты переведены (14.12.2026): переключатель ведёт на пару в обе стороны', () => {
		expect(EN_PAGES).toEqual(['/', '/about', '/contacts'])
		for (const p of ['/about', '/contacts']) {
			expect(alternatePath(p)).toBe(`/en${p}`)
			expect(alternatePath(`/en${p}`)).toBe(p)
			expect(alternatePath(`/en${p}/`)).toBe(p)
			expect(localePath(p, 'en')).toBe(`/en${p}`)
		}
		// Сравнения путей без префикса (футер на /contacts, подсветка меню) — через basePath
		expect(basePath('/en/contacts')).toBe('/contacts')
	})
})

describe('i18n: словари и данные', () => {
	it('у английского словаря те же ключи, что у русского', () => {
		expect(keys(UI_EN).sort()).toEqual(keys(UI_RU).sort())
	})

	it('множественное число — по правилам языка', () => {
		expect([1, 2, 5, 21, 12].map(UI_RU.services.count)).toEqual(['1 услуга', '2 услуги', '5 услуг', '21 услуга', '12 услуг'])
		expect([1, 2, 21].map(UI_EN.services.count)).toEqual(['1 service', '2 services', '21 services'])
	})

	it('английские тексты кейсов — у каждого проекта', () => {
		expect(Object.keys(PROJECT_COPY_EN).sort()).toEqual(PROJECTS.map(p => p.slug).sort())
		for (const copy of Object.values(PROJECT_COPY_EN)) {
			expect(copy.title).not.toMatch(/[А-Яа-яЁё]/)
			expect(copy.summary).not.toMatch(/[А-Яа-яЁё]/)
		}
	})

	it('английская главная: H1 по строкам = текст H1, акцент не рвётся, без рублей и без кириллицы', () => {
		const hero = HOME_EN.hero
		expect(hero.lines.join(' ')).toBe(hero.title)
		expect(hero.title.split(hero.accent).length).toBe(2)
		expect(hero.lines.some(l => l.includes(hero.accent))).toBe(true)
		const text = JSON.stringify(HOME_EN)
		expect(text).not.toMatch(/[А-Яа-яЁё]/)
		expect(text).not.toMatch(/₽|руб/)
		// Типографика: апостроф ’, не машинописный '
		expect(text).not.toMatch(/\w'\w/)
		expect(JSON.stringify([UI_EN, PROJECT_COPY_EN, DIRECT_EN, ABOUT_EN, META_EN])).not.toMatch(/\w'\w/)
		// Своя структура: без процесса, цен и FAQ русской главной — с блоком «How I work»
		expect(HOME_EN.sections).toEqual(['projects', 'services', 'format', 'about'])
		expect(HOME.sections).toEqual(['projects', 'services', 'process', 'pricing', 'about', 'faq'])
		expect(HOME_EN.format?.languages.map(l => l.value).join(' ')).toMatch(/basic/)
	})

	it('мета английских страниц: у каждой страницы версии своя, без кириллицы и рублей; ключи — как у русской', () => {
		expect(Object.keys(META_EN).sort()).toEqual(Object.keys(RU_META).sort())
		const text = JSON.stringify(META_EN)
		expect(text).not.toMatch(/[А-Яа-яЁё]|₽/)
		const titles = Object.values(META_EN).map(m => m.title)
		expect(new Set(titles).size).toBe(titles.length)
	})

	it('прямые контакты английской версии: почта, Telegram, WhatsApp, LinkedIn — без телефона и MAX', () => {
		expect(DIRECT_EN.channels.map(c => c.key)).toEqual(['email', 'telegram', 'whatsapp', 'linkedin'])
		expect(DIRECT_EN.channels.find(c => c.key === 'whatsapp')!.href).toMatch(/^https:\/\/wa\.me\/\d+$/)
		expect(JSON.stringify(DIRECT_EN)).not.toMatch(/max\.ru|tel:/i)
		expect(HOME_EN.social).not.toContain('max')
	})
})

describe('плашка английской версии', () => {
	it('предлагается, если основной язык браузера не русский', () => {
		expect(prefersNonRussian(['en-US', 'ru'])).toBe(true)
		expect(prefersNonRussian(['de'])).toBe(true)
		expect(prefersNonRussian(['ru-RU', 'en'])).toBe(false)
		expect(prefersNonRussian(['ru'])).toBe(false)
		expect(prefersNonRussian([])).toBe(false)
	})
})
