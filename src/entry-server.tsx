import { StrictMode } from 'react'
import { prerenderToNodeStream } from 'react-dom/static'
import { StaticRouter } from 'react-router-dom'
import App from './app/App'
import { HeadReportContext, documentHtml, headTags } from './app/head'
import type { HeadMeta, HeadTags } from './app/head'
import { SITE_URL } from './data/meta'
import { PRERENDER_PATHS } from './data/sitemap'
import { EN_PREFIX, localeOf } from './i18n/locale'
import { NOT_FOUND_FILES } from './app/staticRoutes'
import { loadEn } from './i18n/loadEn'

/**
 * Пререндер (code.md §12, SEO): точка входа отдельной SSR-сборки (`vite build --ssr src/entry-server.tsx`), её вызывает
 * scripts/prerender.mjs после клиентской сборки. Каждый адрес PRERENDER_PATHS рендерится тем же App, что и в браузере
 * (StaticRouter вместо BrowserRouter), мета страницы собирается через HeadReportContext. Без DOM: всё, что трогает
 * window и document, живёт в эффектах, а порталы ждут клиента (hooks/useIsClient.ts)
 */

/**
 * Адреса, которых нет ни в одном маршруте: по ним рендерятся страницы 404 версий — 404.html и en/404.html
 * (app/staticRoutes.ts NOT_FOUND_FILES; nginx отдаёт английскую на /en/…)
 */
const NOT_FOUND_PROBES = {
	ru: '/__prerender-not-found__',
	en: `${EN_PREFIX}/__prerender-not-found__`,
} as const

/** `notFound` — отрендерилась страница 404 (её мета с noindex); noindex закрытой английской версии (EN_INDEXED false) — не 404 */
export type RenderedPage = { html: string; head: HeadTags; notFound: boolean }

/** `siteUrl` — публичный адрес для canonical и hreflang: при сборке VITE_SITE_URL, тесты передают свой (у них домена нет) */
export async function renderPage(path: string, siteUrl: string | undefined = SITE_URL): Promise<RenderedPage> {
	const collected: { page: HeadMeta | null } = { page: null }
	const report = (page: HeadMeta) => {
		collected.page = page
	}
	// Английский набор — до рендера, как в браузере (main.tsx): HTML собирается без приостановки
	if (localeOf(path) === 'en') await loadEn()
	// prerender, а не renderToString: дожидается Suspense (ленивые данные и страницы появятся — HTML останется полным)
	const { prelude } = await prerenderToNodeStream(
		<StrictMode>
			<HeadReportContext value={report}>
				<StaticRouter location={path}>
					<App />
				</StaticRouter>
			</HeadReportContext>
		</StrictMode>
	)
	const decoder = new TextDecoder()
	let html = ''
	for await (const chunk of prelude) html += decoder.decode(chunk as Uint8Array, { stream: true })
	html += decoder.decode()
	return { html, head: headTags(collected.page, path, siteUrl), notFound: !!collected.page?.noindex }
}

/** Файл в dist/ для адреса: / → index.html, /about → about/index.html (nginx: try_files $uri/index.html) */
export const fileForPath = (path: string) => (path === '/' ? 'index.html' : `${path.replace(/^\/+|\/+$/g, '')}/index.html`)

/**
 * Все страницы сборки: HTML каждого адреса PRERENDER_PATHS и страницы 404 версий — 404.html и en/404.html (path null:
 * без гидратации, приложение рендерится заново на любом адресе). `template` — dist/index.html клиентской сборки
 * (с подключёнными скриптами и стилями), `siteUrl` — как у renderPage. Адрес из списка, который отрендерился страницей
 * 404, — ошибка сборки: значит, список и данные разошлись
 */
export async function prerenderAll(template: string, siteUrl: string | undefined = SITE_URL) {
	const files: { file: string; html: string }[] = []
	for (const path of PRERENDER_PATHS) {
		const page = await renderPage(path, siteUrl)
		if (page.notFound) throw new Error(`Пререндер: ${path} отрендерился как 404 — адреса нет в данных сайта`)
		files.push({ file: fileForPath(path), html: documentHtml(template, { path, ...page }) })
	}
	for (const locale of ['ru', 'en'] as const) {
		const notFound = await renderPage(NOT_FOUND_PROBES[locale], siteUrl)
		if (!notFound.notFound) throw new Error(`Пререндер: ${NOT_FOUND_PROBES[locale]} не отрендерился как 404`)
		files.push({ file: NOT_FOUND_FILES[locale], html: documentHtml(template, { path: null, ...notFound }) })
	}
	return files
}
