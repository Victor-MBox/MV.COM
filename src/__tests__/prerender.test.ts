import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ROUTE_PATHS } from '../app/routes'
import { DEFAULT_META, documentHtml, headTags } from '../app/head'
import { OFFER_META, SITE_META, projectMeta } from '../data/meta'
import { PRERENDER_PATHS, SITEMAP_PATHS } from '../data/sitemap'
import { getProject } from '../data/projects'
import { fileForPath, prerenderAll, renderPage } from '../entry-server'

const SITE = 'https://example.com'
const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')
const routePattern = (route: string) => new RegExp('^' + route.replace(/:[^/]+/g, '[^/]+') + '$')

// Шаблон как у клиентской сборки: index.html с пустым #root
const TEMPLATE = read('index.html')

describe('пререндер: адреса', () => {
	it('весь sitemap, каждый маршрут ROUTE_PATHS покрыт хотя бы одним адресом, без повторов', () => {
		for (const path of SITEMAP_PATHS) expect(PRERENDER_PATHS).toContain(path)
		for (const route of ROUTE_PATHS) expect(PRERENDER_PATHS.some(p => routePattern(route).test(p)), route).toBe(true)
		for (const path of PRERENDER_PATHS) expect(ROUTE_PATHS.some(r => routePattern(r).test(path)), path).toBe(true)
		expect(new Set(PRERENDER_PATHS).size).toBe(PRERENDER_PATHS.length)
	})

	it('файл для адреса — каталог с index.html, главная — index.html', () => {
		expect(fileForPath('/')).toBe('index.html')
		expect(fileForPath('/about')).toBe('about/index.html')
		expect(fileForPath('/services/promotion/seo')).toBe('services/promotion/seo/index.html')
	})
})

describe('пререндер: head', () => {
	it('headTags: canonical только на публичном домене и не у noindex; без меты — дефолты главной без canonical', () => {
		expect(headTags(SITE_META.about, '/about', SITE)).toEqual({ ...SITE_META.about, url: `${SITE}/about`, image: undefined, noindex: false })
		expect(headTags(SITE_META.about, '/about', undefined).url).toBeUndefined()
		expect(headTags(SITE_META.notFound, '/x', SITE)).toMatchObject({ url: undefined, noindex: true })
		expect(headTags(null, '/blog', SITE)).toEqual({ ...DEFAULT_META, url: undefined, image: undefined, noindex: false })
		expect(headTags({ ...SITE_META.about, image: '/assets/a.png' }, '/about', SITE).image).toBe(`${SITE}/assets/a.png`)
	})

	it('documentHtml: title, description, Open Graph, canonical, адрес в #root; спецсимволы экранированы', () => {
		const head = headTags({ title: 'A & "B" <C>', description: 'Д & "Е"' }, '/about', SITE)
		const html = documentHtml(TEMPLATE, { path: '/about', html: '<h1>Обо мне</h1>', head })
		expect(html).toContain('<title>A &amp; "B" &lt;C&gt;</title>')
		expect(html).toContain('<meta name="description" content="Д &amp; &quot;Е&quot;" />')
		expect(html).toContain('<meta property="og:title" content="A &amp; &quot;B&quot; &lt;C&gt;" />')
		expect(html).toContain(`<link rel="canonical" href="${SITE}/about" />`)
		expect(html).toContain(`<meta property="og:url" content="${SITE}/about" />`)
		expect(html).toContain('<div id="root" data-prerendered="/about"><h1>Обо мне</h1></div>')
		expect(html).not.toContain('noindex')
		// Подтверждение прав в поисковиках остаётся на каждой странице
		expect(html).toContain('google-site-verification')
		expect(html).toContain('yandex-verification')
	})

	it('documentHtml: 404 — noindex, без canonical и без адреса в #root (рендер заново, без гидратации)', () => {
		const html = documentHtml(TEMPLATE, { path: null, html: '<p>нет</p>', head: headTags(SITE_META.notFound, '/x', SITE) })
		expect(html).toContain('<meta name="robots" content="noindex" />')
		expect(html).not.toContain('rel="canonical"')
		expect(html).toContain('<div id="root"><p>нет</p></div>')
	})

	it('documentHtml: шаблон без пустого #root (уже пререндеренный) — ошибка сборки', () => {
		const done = documentHtml(TEMPLATE, { path: '/', html: '<p>x</p>', head: headTags(null, '/', SITE) })
		expect(() => documentHtml(done, { path: '/', html: '', head: headTags(null, '/', SITE) })).toThrow(/#root|root/)
	})

	it('index.html: интро шапки ставится до отрисовки тем же ключом, что в HomePage', () => {
		expect(read('src/pages/home/HomePage.tsx')).toMatch(/INTRO_KEY = 'home-intro-played'/)
		expect(TEMPLATE).toContain("sessionStorage.getItem('home-intro-played')")
	})
})

describe('пререндер: рендер приложения без DOM', () => {
	it('страница рендерится в Node со своей мета и заголовком', async () => {
		const about = await renderPage('/about')
		expect(about.head.title).toBe(SITE_META.about.title)
		expect(about.html).toMatch(/<h1[^>]*>.*Виктор.*Мацаков.*<\/h1>/s)

		const landing = await renderPage('/services/landing')
		expect(landing.head.title).toBe(OFFER_META.landing.title)

		const norandoms = await renderPage('/portfolio/norandoms')
		expect(norandoms.head.title).toBe(projectMeta(getProject('norandoms')!).title)

		// Блог своей меты не ставит — дефолты главной
		expect((await renderPage('/blog')).head.title).toBe(DEFAULT_META.title)
		// Порталы (меню, модалка, уведомление о cookie) ждут клиента — в HTML их нет
		expect(about.html).not.toContain('cookieNotice')
	})

	it('неизвестный оффер — страница 404 с noindex', async () => {
		const page = await renderPage('/services/nope')
		expect(page.head.noindex).toBe(true)
		expect(page.head.title).toBe(SITE_META.notFound.title)
	})

	it('prerenderAll: все адреса и 404.html, ни один адрес списка не стал 404', async () => {
		const files = await prerenderAll(TEMPLATE)
		expect(files.map(f => f.file)).toEqual([...PRERENDER_PATHS.map(fileForPath), '404.html'])
		for (const f of files.slice(0, -1)) expect(f.html, f.file).toMatch(/<h1[\s>]/)
		expect(files.at(-1)!.html).toContain('content="noindex"')
	}, 30_000)
})
