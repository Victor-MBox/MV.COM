import { describe, expect, it } from 'vitest'
import { ROUTE_PATHS } from '../app/routes'
import { OFFERS, offerPath } from '../data/offers'
import { PROJECTS } from '../data/projects'
import { ROBOTS_DISALLOW, SITEMAP_PATHS, robotsDisallow, robotsTxt, seoFiles, sitemapXml } from '../data/sitemap'
import { EN_INDEXED } from '../data/enPages'
import { CV_EN_PATH } from '../data/cv'

const SITE = 'https://example.com'

/** '/services/:offer' → /^\/services\/[^/]+$/ */
const routePattern = (route: string) => new RegExp('^' + route.replace(/:[^/]+/g, '[^/]+') + '$')

describe('sitemap', () => {
	it('каждый адрес — существующий маршрут приложения, без повторов', () => {
		const patterns = ROUTE_PATHS.map(routePattern)
		for (const path of SITEMAP_PATHS) expect(patterns.some(p => p.test(path)), path).toBe(true)
		expect(new Set(SITEMAP_PATHS).size).toBe(SITEMAP_PATHS.length)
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
		expect(xml.startsWith('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">')).toBe(true)
		const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1])
		expect(locs).toHaveLength(SITEMAP_PATHS.length)
		expect(locs[0]).toBe('https://example.com/')
		expect(locs).toContain('https://example.com/portfolio/norandoms')
		expect(locs.slice(1).every(u => u.startsWith(SITE + '/') && !u.endsWith('/'))).toBe(true)
	})

	it('robots.txt: закрыты обработчик формы, блог и — пока /en закрыт от индекса — английское CV; Sitemap — только с публичным адресом', () => {
		// Правило CV — из флага индексации английской версии (этап 6 плана откроет и /en, и PDF)
		expect(robotsDisallow(false)).toEqual(['/api/', '/blog', '/victor-matsakov-cv-en.pdf'])
		expect(robotsDisallow(true)).toEqual(['/api/', '/blog'])
		expect(ROBOTS_DISALLOW).toEqual(robotsDisallow(EN_INDEXED))
		expect(EN_INDEXED).toBe(false)
		expect(robotsTxt(SITE)).toBe(
			'User-agent: *\nDisallow: /api/\nDisallow: /blog\nDisallow: /victor-matsakov-cv-en.pdf\n\nSitemap: https://example.com/sitemap.xml\n'
		)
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
