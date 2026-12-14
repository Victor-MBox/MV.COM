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
import { PROJECTS, getProject } from '../data/projects'
import { PROJECT_COPY_EN } from '../data/projects.en'
import { fileForPath, prerenderAll, renderPage } from '../entry-server'
import { NOT_FOUND_FILES } from '../app/staticRoutes'
import { ABOUT_EN } from '../data/about.en'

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
		expect(alternateLinks('/services', SITE)).toEqual([])
		expect(alternateLinks('/', undefined)).toEqual([])
		// Пара «Обо мне» (14.12.2026) — та же с обеих сторон
		const about = [
			{ hreflang: 'ru', href: `${SITE}/about` },
			{ hreflang: 'en', href: `${SITE}/en/about` },
			{ hreflang: 'x-default', href: `${SITE}/en/about` },
		]
		expect(alternateLinks('/about', SITE)).toEqual(about)
		expect(alternateLinks('/en/about', SITE)).toEqual(about)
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
		// Кейсы переведены (14.12.2026): карточки ведут на /en/portfolio/…, пометки «in Russian» нет, «All projects» — на месте
		for (const p of PROJECTS) expect(page.html).toContain(`href="/en/portfolio/${p.slug}"`)
		expect(page.html).not.toContain('caseCard__lang')
		expect(page.html).toMatch(/href="\/en\/portfolio"[^>]*>(<[^>]+>)*All projects/)
		expect(own).toContain('directContacts__note')
	})

	it('русская страница: переключатель ведёт на английскую пару, без пары — на /en', async () => {
		expect((await renderPage('/')).html).toMatch(/<a class="localeSwitch" href="\/en" hrefLang="en">/)
		expect((await renderPage('/about')).html).toMatch(/<a class="localeSwitch" href="\/en\/about" hrefLang="en">/)
		expect((await renderPage('/contacts')).html).toMatch(/<a class="localeSwitch" href="\/en\/contacts" hrefLang="en">/)
		expect((await renderPage('/services')).html).toMatch(/<a class="localeSwitch" href="\/en" hrefLang="en">/)
		// Портфолио и кейсы (14.12.2026) — на свою пару; «кейс изнутри» без пары — на /en
		expect((await renderPage('/portfolio')).html).toMatch(/<a class="localeSwitch" href="\/en\/portfolio" hrefLang="en">/)
		for (const p of PROJECTS) {
			const html = (await renderPage(`/portfolio/${p.slug}`)).html
			expect(html).toContain(`<a class="localeSwitch" href="/en/portfolio/${p.slug}" hrefLang="en">`)
		}
		expect((await renderPage('/portfolio/norandoms/inside')).html).toMatch(/<a class="localeSwitch" href="\/en" hrefLang="en">/)
	})

	it('/en/portfolio — английское портфолио: мета, широкие карточки на английские кейсы, без пометки «in Russian»', async () => {
		const page = await renderPage('/en/portfolio')
		expect(page.notFound).toBe(false)
		expect(page.head).toMatchObject({ lang: 'en', title: META_EN.portfolio.title, noindex: true })
		expect(page.html).toMatch(/<a class="localeSwitch" href="\/portfolio" hrefLang="ru">/)
		for (const p of PROJECTS) expect(page.html).toContain(`href="/en/portfolio/${p.slug}"`)
		expect(page.html).not.toMatch(/href="\/portfolio\//)
		expect(page.html).not.toContain('caseCard__lang')
		// Меню: Work подсвечен
		expect(page.html).toMatch(/aria-current="page" class="is-active[^"]*"[^>]*href="\/en\/portfolio"/)
		// Фильтров при четырёх проектах нет — подписи категорий (русские ключи) не выводятся
		expect(page.html).not.toContain('portfolioPage__filters')
		// Числа — по-английски: «17,000+»
		expect(page.html).toContain('17,000')
		expect(page.html).not.toContain('17\u00a0000')
		expect(ownText(page.html)).not.toMatch(/[А-Яа-яЁё]/)
	})

	it('/en/portfolio/:slug — английский кейс: мета, крошка и соседи на /en, «Visit site» с пометкой, без «кейса изнутри»', async () => {
		for (const p of PROJECTS) {
			const path = `/en/portfolio/${p.slug}`
			const page = await renderPage(path)
			const copy = PROJECT_COPY_EN[p.slug]
			expect(page.notFound, path).toBe(false)
			expect(page.head, path).toMatchObject({ lang: 'en', ...META_EN.project(copy), noindex: true })
			expect(page.html).toContain(`<a class="localeSwitch" href="/portfolio/${p.slug}" hrefLang="ru">`)
			// Крошка и соседние кейсы — в английской версии; ссылки на «кейс изнутри» нет
			expect(page.html).toContain('href="/en/portfolio"')
			expect(page.html).toMatch(/projectPage__navLink[^>]*href="\/en\/portfolio\//)
			// Русские адреса — только у переключателя RU / EN
			const links = page.html.replace(/<a class="localeSwitch"[^>]*>/, '')
			expect(links).not.toMatch(/href="\/portfolio/)
			expect(page.html).not.toContain('/inside')
			expect(page.html).toContain(copy.tagline)
			// Подсветка Work в меню и на странице кейса
			expect(page.html).toMatch(/aria-current="page" class="is-active[^"]*"[^>]*href="\/en\/portfolio"/)
			// Сайт клиента русский: пометка и hreflang у кнопки
			if (p.link) {
				expect(page.html).toContain(`href="${p.link}" hrefLang="ru"`)
				expect(page.html).toContain('<span class="button__note">in Russian</span>')
			}
			// Видео-рассказ — английские главы и заглушка загрузки
			expect(page.html).toContain(copy.video!.chapters.intro.title.replace(/ —/g, '\u00a0—'))
			expect(page.html).toContain('Loading video')
			expect(page.html).not.toContain('<form')
			expect(ownText(page.html), path).not.toMatch(/[А-Яа-яЁё]/)
		}
		// Русский кейс — по-прежнему без пометки у «Открыть сайт»
		const ru = await renderPage('/portfolio/norandoms')
		expect(ru.html).not.toContain('button__note')
		expect(ru.html).not.toContain('hrefLang="ru"')
	})

	it('/en/about — английская «Обо мне»: свой текст и мета, без резюме и ссылок на непереведённые страницы, языки', async () => {
		const page = await renderPage('/en/about')
		expect(page.notFound).toBe(false)
		expect(page.head).toMatchObject({ lang: 'en', title: META_EN.about.title, noindex: true })
		expect(page.html).toMatch(/<a class="localeSwitch" href="\/about" hrefLang="ru">/)
		expect(page.html).toContain(ABOUT_EN.intro.text)
		expect(page.html).toContain('March 2025 – present')
		expect(page.html).toContain('languageList')
		expect(page.html).not.toContain('.pdf')
		// «See projects» — английское портфолио (14.12.2026); условия для агентств не переведены — ссылки нет
		expect(page.html).toContain('href="/en/portfolio"')
		expect(page.html).not.toContain('href="/services/agencies"')
		expect(page.html).not.toContain('href="/portfolio"')
		// Меню /en: About подсвечен, Contact рядом, непереведённых разделов нет
		expect(page.html).toMatch(/aria-current="page" class="is-active[^"]*"[^>]*href="\/en\/about"/)
		expect(page.html).toContain('href="/en/contacts"')
		expect(page.html).not.toContain('href="/services"')
		expect(page.html).not.toContain('<form')
		expect(ownText(page.html)).not.toMatch(/[А-Яа-яЁё]/)
	})

	it('/en/contacts — без формы, вопросов, телефона и MAX; прямые контакты один раз — футер без блока', async () => {
		const page = await renderPage('/en/contacts')
		expect(page.notFound).toBe(false)
		expect(page.head).toMatchObject({ lang: 'en', title: META_EN.contacts.title, noindex: true })
		expect(page.html).toMatch(/<a class="localeSwitch" href="\/contacts" hrefLang="ru">/)
		expect(page.html).not.toContain('<form')
		expect(page.html).not.toMatch(/tel:|max\.ru/)
		expect(page.html).not.toContain('id="faq"')
		expect(page.html).not.toContain('href="/privacy"')
		expect(page.html.match(/class="directContacts"/g)).toHaveLength(1)
		expect(page.html).toContain('siteFooter siteFooter--bare')
		expect(page.html).not.toContain('siteFooter__main')
		expect(page.html).toContain('languageList')
		expect(page.html).toMatch(/aria-current="page" class="is-active[^"]*"[^>]*href="\/en\/contacts"/)
		expect(ownText(page.html)).not.toMatch(/[А-Яа-яЁё]/)

		// Русские контакты — по-прежнему форма на странице и футер без формы
		const ru = await renderPage('/contacts')
		expect(ru.html).toContain('<form')
		expect(ru.html).toContain('siteFooter siteFooter--bare')
		expect(ru.html).not.toContain('directContacts')
	})

	it('/en/… без перевода — страница 404 английской версии', async () => {
		for (const path of ['/en/services', '/en/portfolio/nope', '/en/portfolio/norandoms/inside', '/en/nope']) {
			const page = await renderPage(path)
			expect(page.notFound, path).toBe(true)
			expect(page.head).toMatchObject({ lang: 'en', title: META_EN.notFound.title, url: undefined })
		}
	})

	it('prerenderAll: все адреса и страницы 404 обеих версий, ни один адрес списка не стал 404', async () => {
		const files = await prerenderAll(TEMPLATE)
		expect(files.map(f => f.file)).toEqual([...PRERENDER_PATHS.map(fileForPath), NOT_FOUND_FILES.ru, NOT_FOUND_FILES.en])
		for (const f of files.slice(0, -2)) expect(f.html, f.file).toMatch(/<h1[\s>]/)

		const [ru, en] = files.slice(-2).map(f => f.html)
		for (const html of [ru, en]) {
			expect(html).toContain('<meta name="robots" content="noindex" />')
			expect(html).not.toContain('rel="canonical"')
			// Одна страница на любые адреса — без гидратации
			expect(html).not.toContain('data-prerendered')
		}
		expect(ru).toContain('<html lang="ru">')
		expect(ru).toContain(`<title>${SITE_META.notFound.title}</title>`)
		// Английская 404 — английский текст сразу в HTML, ссылка на английскую главную
		expect(en).toContain('<html lang="en">')
		expect(en).toContain(`<title>${META_EN.notFound.title}</title>`)
		expect(en).toContain('<meta property="og:locale" content="en_US" />')
		expect(en).toContain('href="/en"')
		const root = en.slice(en.indexOf('<div id="root">'))
		expect(ownText(root)).not.toMatch(/[А-Яа-яЁё]/)
	}, 30_000)
})
