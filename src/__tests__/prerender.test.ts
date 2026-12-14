import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { EN_ROUTE_PATHS, ROUTE_PATHS } from '../app/routes'
import { DEFAULT_META, alternateLinks, documentHtml, headTags } from '../app/head'
import type { HeadTags } from '../app/head'
import { OFFER_META, SITE_META, projectMeta } from '../data/meta'
import { META_EN } from '../data/meta.en'
import { HOME_EN } from '../data/home.en'
import { EN_INDEXED, EN_PAGES, HREFLANG_ENABLED } from '../data/enPages'
import { PRERENDER_PATHS, SITEMAP_PATHS } from '../data/sitemap'
import { getProject } from '../data/projects'
import { fileForPath, prerenderAll, renderPage } from '../entry-server'

const SITE = 'https://example.com'
const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')
const routePattern = (route: string) => new RegExp('^' + route.replace(/:[^/]+/g, '[^/]+') + '$')

// Шаблон как у клиентской сборки: index.html с пустым #root
const TEMPLATE = read('index.html')

/**
 * HTML без обложек кейсов и элементов с lang="ru": обложки — живая вёрстка русских сайтов клиентов (floatingPreview),
 * её не переводят; lang="ru" — подпись переключателя «Русская версия». Остальной текст английской страницы — английский
 */
function ownText(html: string) {
	let out = html.replace(/<span class="srOnly" lang="ru">[^<]*<\/span>/g, '')
	for (;;) {
		const start = out.indexOf('<div class="caseCard__cover')
		if (start < 0) return out
		let depth = 0
		let i = start
		const tag = /<\/?div\b/g
		tag.lastIndex = start
		for (let m = tag.exec(out); m; m = tag.exec(out)) {
			depth += m[0] === '<div' ? 1 : -1
			if (depth === 0) {
				i = out.indexOf('>', m.index) + 1
				break
			}
		}
		out = out.slice(0, start) + out.slice(i)
	}
}

describe('пререндер: адреса', () => {
	it('весь sitemap, каждый маршрут ROUTE_PATHS и EN_ROUTE_PATHS покрыт хотя бы одним адресом, без повторов', () => {
		const routes = [...ROUTE_PATHS, ...EN_ROUTE_PATHS]
		for (const path of SITEMAP_PATHS) expect(PRERENDER_PATHS).toContain(path)
		for (const route of routes) expect(PRERENDER_PATHS.some(p => routePattern(route).test(p)), route).toBe(true)
		for (const path of PRERENDER_PATHS) expect(routes.some(r => routePattern(r).test(path)), path).toBe(true)
		expect(new Set(PRERENDER_PATHS).size).toBe(PRERENDER_PATHS.length)
	})

	it('английская версия: /en + путь каждой страницы EN_PAGES, в sitemap её нет до индексации', () => {
		expect(EN_ROUTE_PATHS).toEqual(EN_PAGES.map(p => (p === '/' ? '/en' : `/en${p}`)))
		for (const path of EN_ROUTE_PATHS) expect(PRERENDER_PATHS).toContain(path)
		expect(fileForPath('/en')).toBe('en/index.html')
		expect(EN_INDEXED).toBe(false)
		expect(HREFLANG_ENABLED).toBe(false)
		expect(SITEMAP_PATHS.filter(p => p === '/en' || p.startsWith('/en/'))).toEqual([])
	})

	it('файл для адреса — каталог с index.html, главная — index.html', () => {
		expect(fileForPath('/')).toBe('index.html')
		expect(fileForPath('/about')).toBe('about/index.html')
		expect(fileForPath('/services/promotion/seo')).toBe('services/promotion/seo/index.html')
	})
})

describe('пререндер: head', () => {
	it('headTags: canonical только на публичном домене и не у noindex; без меты — дефолты главной без canonical', () => {
		const ru = { lang: 'ru', ogLocale: 'ru_RU', siteName: 'Виктор Мацаков', alternates: [] }
		expect(headTags(SITE_META.about, '/about', SITE)).toEqual({ ...ru, ...SITE_META.about, url: `${SITE}/about`, image: undefined, noindex: false })
		expect(headTags(SITE_META.about, '/about', undefined).url).toBeUndefined()
		expect(headTags(SITE_META.notFound, '/x', SITE)).toMatchObject({ url: undefined, noindex: true })
		expect(headTags(null, '/blog', SITE)).toEqual({ ...ru, ...DEFAULT_META, url: undefined, image: undefined, noindex: false })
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

	it('headTags английской версии: язык, og:locale и название сайта по-английски, noindex до индексации, canonical — на себя', () => {
		expect(headTags(META_EN.home, '/en', SITE)).toEqual({
			lang: 'en',
			ogLocale: 'en_US',
			siteName: 'Victor Matsakov',
			...META_EN.home,
			url: `${SITE}/en`,
			image: undefined,
			noindex: true,
			alternates: [],
		})
		// 404 английской версии — как русская: без canonical
		expect(headTags(META_EN.notFound, '/en/services', SITE)).toMatchObject({ lang: 'en', url: undefined, noindex: true })
	})

	it('hreflang: у страницы с парой — ru, en и x-default (→ en), одинаково с обеих версий; без пары и без домена — нет', () => {
		const pair = [
			{ hreflang: 'ru', href: `${SITE}/` },
			{ hreflang: 'en', href: `${SITE}/en` },
			{ hreflang: 'x-default', href: `${SITE}/en` },
		]
		expect(alternateLinks('/', SITE)).toEqual(pair)
		expect(alternateLinks('/en', SITE)).toEqual(pair)
		expect(alternateLinks('/en/', SITE)).toEqual(pair)
		expect(alternateLinks('/about', SITE)).toEqual([])
		expect(alternateLinks('/', undefined)).toEqual([])
	})

	it('documentHtml: <html lang>, og:locale, og:site_name и hreflang по версии; у русской шаблон не меняется', () => {
		const en: HeadTags = { ...headTags(META_EN.home, '/en', SITE), alternates: alternateLinks('/en', SITE) }
		const html = documentHtml(TEMPLATE, { path: '/en', html: '<h1>Hi</h1>', head: en })
		expect(html).toContain('<html lang="en">')
		expect(html).toContain('<meta property="og:locale" content="en_US" />')
		expect(html).toContain('<meta property="og:site_name" content="Victor Matsakov" />')
		expect(html).toContain(`<link rel="canonical" href="${SITE}/en" />`)
		expect(html).toContain(`<link rel="alternate" hreflang="ru" href="${SITE}/" />`)
		expect(html).toContain(`<link rel="alternate" hreflang="x-default" href="${SITE}/en" />`)
		expect(html).toContain('<meta name="robots" content="noindex" />')

		const ru = documentHtml(TEMPLATE, { path: '/', html: '', head: headTags(SITE_META.home, '/', SITE) })
		expect(ru).toContain('<html lang="ru">')
		expect(ru).toContain('<meta property="og:locale" content="ru_RU" />')
		expect(ru).toContain('<meta property="og:site_name" content="Виктор Мацаков" />')
		expect(ru).not.toContain('hreflang')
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
		expect(page.notFound).toBe(true)
		expect(page.head.noindex).toBe(true)
		expect(page.head.title).toBe(SITE_META.notFound.title)
	})

	it('/en — английская главная: свой текст и мета, noindex, но не 404; переключатель ведёт на русскую', async () => {
		const page = await renderPage('/en')
		expect(page.notFound).toBe(false)
		expect(page.head).toMatchObject({ lang: 'en', title: META_EN.home.title, noindex: true })
		expect(page.html).toContain(HOME_EN.hero.lines[0])
		expect(page.html).toMatch(/<a class="localeSwitch" href="\/" hrefLang="ru">/)
		// Формы и русских документов в английской версии нет — вместо них прямые контакты
		expect(page.html).not.toContain('<form')
		expect(page.html).toContain('directContacts')
		expect(page.html).not.toContain('href="/privacy"')
		const own = ownText(page.html)
		expect(own).not.toMatch(/[А-Яа-яЁё]/)
		// Вырезаны только обложки: карточки кейсов и футер на месте
		expect(own.match(/class="caseCard__title"/g)).toHaveLength(4)
		expect(own).toContain('directContacts__note')
	})

	it('русская страница: переключатель ведёт на английскую пару, без пары — на /en', async () => {
		expect((await renderPage('/')).html).toMatch(/<a class="localeSwitch" href="\/en" hrefLang="en">/)
		expect((await renderPage('/about')).html).toMatch(/<a class="localeSwitch" href="\/en" hrefLang="en">/)
	})

	it('/en/… без перевода — страница 404 английской версии', async () => {
		for (const path of ['/en/services', '/en/portfolio/norandoms', '/en/nope']) {
			const page = await renderPage(path)
			expect(page.notFound, path).toBe(true)
			expect(page.head).toMatchObject({ lang: 'en', title: META_EN.notFound.title, url: undefined })
		}
	})

	it('prerenderAll: все адреса и 404.html, ни один адрес списка не стал 404', async () => {
		const files = await prerenderAll(TEMPLATE)
		expect(files.map(f => f.file)).toEqual([...PRERENDER_PATHS.map(fileForPath), '404.html'])
		for (const f of files.slice(0, -1)) expect(f.html, f.file).toMatch(/<h1[\s>]/)
		expect(files.at(-1)!.html).toContain('content="noindex"')
	}, 30_000)
})
