import { describe, expect, it } from 'vitest'
import { EN_ROUTE_PATHS, ROUTE_PATHS } from '../app/routes'
import { alternateLinks, headTags } from '../app/head'
import { OFFERS, offerPath } from '../data/offers'
import { PROJECTS } from '../data/projects'
import { ROBOTS_DISALLOW, SITEMAP_PATHS, robotsDisallow, robotsTxt, seoFiles, sitemapPaths, sitemapXml } from '../data/sitemap'
import { EN_INDEXED, EN_PAGES, HREFLANG_ENABLED } from '../data/enPages'
import { CV_EN_PATH } from '../data/cv'
import { canonicalUrl } from '../data/meta'
import { pathIn } from '../i18n/locale'

const SITE = 'https://example.com'

/** '/services/:offer' → /^\/services\/[^/]+$/ */
const routePattern = (route: string) => new RegExp('^' + route.replace(/:[^/]+/g, '[^/]+') + '$')

const isEn = (path: string) => path === '/en' || path.startsWith('/en/')

type Entry = { loc: string; links: { hreflang: string; href: string }[] }

/** Записи sitemap.xml: адрес и его xhtml:link по порядку */
function entries(xml: string): Entry[] {
	return [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => ({
		loc: /<loc>([^<]+)<\/loc>/.exec(body)![1],
		links: [...body.matchAll(/<xhtml:link rel="alternate" hreflang="([^"]+)" href="([^"]+)"\/>/g)].map(m => ({ hreflang: m[1], href: m[2] })),
	}))
}

describe('sitemap', () => {
	it('каждый адрес — существующий маршрут приложения (русский или /en), без повторов', () => {
		const patterns = [...ROUTE_PATHS, ...EN_ROUTE_PATHS].map(routePattern)
		for (const path of SITEMAP_PATHS) expect(patterns.some(p => p.test(path)), path).toBe(true)
		expect(new Set(SITEMAP_PATHS).size).toBe(SITEMAP_PATHS.length)
	})

	it('английская версия открыта (этап 6, 14.12.2026): /en и каждый путь EN_PAGES в sitemap, у каждого русская пара там же', () => {
		expect(EN_INDEXED).toBe(true)
		expect(HREFLANG_ENABLED).toBe(true)
		const en = EN_PAGES.map(p => pathIn(p, 'en'))
		expect(en[0]).toBe('/en')
		expect(SITEMAP_PATHS.filter(isEn)).toEqual(en)
		for (const p of EN_PAGES) expect(SITEMAP_PATHS, p).toContain(p)
		// Закрытая версия (флаг false) — только русские адреса, в прежнем порядке
		expect(sitemapPaths(false)).toEqual(SITEMAP_PATHS.filter(p => !isEn(p)))
		expect(sitemapPaths(true)).toEqual(SITEMAP_PATHS)
	})

	it('все офферы и кейсы на месте; блога, «кейса изнутри» и документов нет', () => {
		for (const o of OFFERS) expect(SITEMAP_PATHS).toContain(offerPath(o))
		for (const p of PROJECTS) expect(SITEMAP_PATHS).toContain(`/portfolio/${p.slug}`)
		expect(SITEMAP_PATHS).toContain('/services/promotion/seo')
		expect(SITEMAP_PATHS.filter(p => p.startsWith('/blog') || p.endsWith('/inside'))).toEqual([])
		for (const doc of ['/privacy', '/personal-data-consent', '/cookies']) expect(SITEMAP_PATHS).not.toContain(doc)
	})

	it('sitemap.xml: абсолютные адреса как у canonical — корень со слэшем, остальные без', () => {
		const xml = sitemapXml(SITE)
		expect(
			xml.startsWith(
				'<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n'
			)
		).toBe(true)
		expect(xml.endsWith('</urlset>\n')).toBe(true)
		const locs = entries(xml).map(e => e.loc)
		expect(locs).toEqual(SITEMAP_PATHS.map(p => canonicalUrl(p, SITE)))
		expect(locs[0]).toBe('https://example.com/')
		expect(locs).toContain('https://example.com/portfolio/norandoms')
		expect(locs).toContain('https://example.com/en')
		expect(locs).toContain('https://example.com/en/portfolio/norandoms')
		expect(locs.slice(1).every(u => u.startsWith(SITE + '/') && !u.endsWith('/'))).toBe(true)
		// Каждый адрес — ровно одна запись <url>, теги закрыты
		expect(xml.match(/<url>/g)).toHaveLength(SITEMAP_PATHS.length)
		expect(xml.match(/<\/url>/g)).toHaveLength(SITEMAP_PATHS.length)
	})

	it('sitemap.xml: у пары — xhtml:link ru / en / x-default (→ en) в обе стороны, адреса = <loc> пары; без пары — ни одной ссылки', () => {
		const list = entries(sitemapXml(SITE))
		const byLoc = new Map(list.map(e => [e.loc, e]))
		const paired = new Set(EN_PAGES.flatMap(p => [p, pathIn(p, 'en')]).map(p => canonicalUrl(p, SITE)))
		for (const p of EN_PAGES) {
			const ru = byLoc.get(canonicalUrl(p, SITE)!)!
			const en = byLoc.get(canonicalUrl(pathIn(p, 'en'), SITE)!)!
			const pair = [
				{ hreflang: 'ru', href: ru.loc },
				{ hreflang: 'en', href: en.loc },
				{ hreflang: 'x-default', href: en.loc },
			]
			expect(ru.links, p).toEqual(pair)
			expect(en.links, p).toEqual(pair)
			// Тот же набор, что hreflang в head обеих страниц (и те же адреса, что их canonical)
			expect(alternateLinks(p, SITE)).toEqual(pair)
			expect(headTags({ title: 't', description: 'd' }, pathIn(p, 'en'), SITE).alternates).toEqual(pair)
			expect(headTags({ title: 't', description: 'd' }, p, SITE).url).toBe(ru.loc)
		}
		// Без пары: лендинг, магазин, мобильные приложения, продвижение
		for (const e of list.filter(e => !paired.has(e.loc))) expect(e.links, e.loc).toEqual([])
		expect(list.filter(e => e.links.length)).toHaveLength(EN_PAGES.length * 2)
		expect(byLoc.get(`${SITE}/services/landing`)!.links).toEqual([])
		expect(byLoc.get(`${SITE}/services/promotion/seo`)!.links).toEqual([])
		// Каждая ссылка ведёт на адрес из этого же sitemap
		for (const e of list) for (const l of e.links) expect(byLoc.has(l.href), l.href).toBe(true)
	})

	it('sitemap.xml при закрытой английской версии — только русские адреса, без xhtml:link', () => {
		const list = entries(sitemapXml(SITE, false))
		expect(list.map(e => e.loc)).toEqual(sitemapPaths(false).map(p => canonicalUrl(p, SITE)))
		expect(list.some(e => e.loc.startsWith(`${SITE}/en`))).toBe(false)
		expect(list.every(e => e.links.length === 0)).toBe(true)
	})

	it('robots.txt: закрыты обработчик формы и блог; английское CV открыто вместе с /en; Sitemap — только с публичным адресом', () => {
		// Правило CV — из флага индексации английской версии: этап 6 (14.12.2026) открыл и /en, и PDF
		expect(robotsDisallow(false)).toEqual(['/api/', '/blog', '/victor-matsakov-cv-en.pdf'])
		expect(robotsDisallow(true)).toEqual(['/api/', '/blog'])
		expect(ROBOTS_DISALLOW).toEqual(robotsDisallow(EN_INDEXED))
		expect(EN_INDEXED).toBe(true)
		expect(robotsTxt(SITE)).toBe('User-agent: *\nDisallow: /api/\nDisallow: /blog\n\nSitemap: https://example.com/sitemap.xml\n')
		expect(robotsTxt(SITE)).not.toContain(CV_EN_PATH)
		expect(robotsTxt(undefined)).not.toContain('Sitemap')
	})

	it('PDF (резюме, CV) — не страницы: в sitemap их нет', () => {
		expect(SITEMAP_PATHS.filter(p => p.endsWith('.pdf'))).toEqual([])
		expect(sitemapXml(SITE)).not.toContain(CV_EN_PATH)
	})

	it('без публичного адреса выпускается только robots.txt', () => {
		expect(Object.keys(seoFiles('https://example.com/'))).toEqual(['robots.txt', 'sitemap.xml'])
		expect(Object.keys(seoFiles('http://localhost:5173'))).toEqual(['robots.txt'])
		expect(Object.keys(seoFiles(undefined))).toEqual(['robots.txt'])
	})
})
