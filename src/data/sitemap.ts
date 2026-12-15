import { canonicalUrl, normalizeSiteUrl } from './meta'
import { EN_INDEXED, EN_PAGES } from './enPages'
import { CV_EN_PATH } from './cv'
import { pathIn } from '../i18n/locale'
import { INSIDE_STORIES, insidePath } from './caseInside'
import { LEGAL_DOCS } from './legal'
import { POSTS } from './posts'
import { OFFERS, PROMOTION_PATH, offerPath } from './offers'
import { PROJECTS } from './projects'

/**
 * Адреса sitemap.xml — страницы, которые должны быть в поиске: главная, каталог услуг, обзор продвижения, все офферы
 * (у SEO, рекламы и аналитики — вложенный путь /services/promotion/:key), портфолио и кейсы, «Обо мне», контакты.
 * Не входят: блог (посты вымышленные, закрыт в robots.txt), «кейс изнутри» /portfolio/:slug/inside (ссылок на него на
 * сайте нет), документы /privacy, /personal-data-consent, /cookies (не закрыты, но клиентов не приводят), 404.
 * Новая страница для поиска → добавить сюда; тест sitemap.test.ts сверяет адреса с ROUTE_PATHS
 */
export const SITEMAP_PATHS: string[] = [
	'/',
	'/services',
	PROMOTION_PATH,
	...OFFERS.map(offerPath),
	'/portfolio',
	...PROJECTS.map(p => `/portfolio/${p.slug}`),
	'/about',
	'/contacts',
]

/**
 * Адреса пререндера (src/entry-server.tsx, scripts/prerender.mjs): каждый получает свой dist/<адрес>/index.html — весь
 * sitemap, страницы вне поиска (блог, «кейс изнутри», документы) и английская версия (data/enPages.ts: /en + путь; в
 * sitemap её нет до индексации), чтобы у любого рабочего адреса был готовый HTML. Адрес, которого здесь нет, nginx
 * отдаёт как 404. Тест prerender.test.ts: покрыт каждый маршрут ROUTE_PATHS и EN_ROUTE_PATHS
 */
export const PRERENDER_PATHS: string[] = [
	...SITEMAP_PATHS,
	...Object.keys(INSIDE_STORIES).map(insidePath),
	'/blog',
	...POSTS.map(p => `/blog/${p.slug}`),
	...Object.values(LEGAL_DOCS).map(doc => doc.path),
	...EN_PAGES.map(path => pathIn(path, 'en')),
]

/**
 * Закрыто от обхода: обработчик формы, блог с вымышленными постами и, пока английская версия закрыта от индекса
 * (EN_INDEXED, этап 6 плана), английское CV — у PDF нет meta robots, noindex для него — только правило robots.txt.
 * В sitemap.xml PDF нет и не будет: там только страницы
 */
export const robotsDisallow = (enIndexed: boolean) => ['/api/', '/blog', ...(enIndexed ? [] : [CV_EN_PATH])]

export const ROBOTS_DISALLOW = robotsDisallow(EN_INDEXED)

const escapeXml = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')

/** sitemap.xml: адреса — те же, что canonical страниц (canonicalUrl), без lastmod — дат изменений у страниц нет */
export function sitemapXml(siteUrl: string) {
	const urls = SITEMAP_PATHS.map(path => `\t<url><loc>${escapeXml(canonicalUrl(path, siteUrl) ?? '')}</loc></url>`)
	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		...urls,
		'</urlset>',
		'',
	].join('\n')
}

/** robots.txt: общие правила для всех роботов; строка Sitemap — только при публичном адресе */
export function robotsTxt(siteUrl: string | undefined) {
	const lines = ['User-agent: *', ...ROBOTS_DISALLOW.map(path => `Disallow: ${path}`)]
	if (siteUrl) lines.push('', `Sitemap: ${siteUrl}/sitemap.xml`)
	return lines.join('\n') + '\n'
}

/**
 * Файлы для корня сборки — их выпускает плагин в vite.config.ts. Адрес сайта — VITE_SITE_URL из .env.production;
 * без публичного адреса (localhost, пусто) sitemap.xml не выпускается: в нём допустимы только абсолютные адреса
 */
export function seoFiles(rawSiteUrl: string | undefined): Record<string, string> {
	const siteUrl = normalizeSiteUrl(rawSiteUrl)
	const files: Record<string, string> = { 'robots.txt': robotsTxt(siteUrl) }
	if (siteUrl) files['sitemap.xml'] = sitemapXml(siteUrl)
	return files
}
