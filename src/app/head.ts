import { createContext } from 'react'
import { SITE_META, canonicalUrl } from '../data/meta'
import type { PageMeta } from '../data/meta'
import { EN_INDEXED, HREFLANG_ENABLED } from '../data/enPages'
import { LOCALE_TAGS, basePath, hasPage, localeOf, pathIn } from '../i18n/locale'

/** Мета страницы для useDocumentMeta: PageMeta и картинка для соцсетей (импорт из resources — станет абсолютным URL) */
export type HeadMeta = PageMeta & { image?: string }

/** Ссылка hreflang: язык (ru, en, x-default) и абсолютный адрес версии */
export type Alternate = { hreflang: string; href: string }

/** Всё, что страница ставит в head: одинаково для пререндера (строкой) и для клиента (DOM) */
export type HeadTags = {
	/** <html lang> версии (i18n/locale.ts) */
	lang: string
	/** og:locale и og:site_name версии */
	ogLocale: string
	siteName: string
	title: string
	description: string
	/** canonical и og:url — на саму страницу (у /en — /en/…), только на публичном домене и не у 404 */
	url?: string
	/** og:image — абсолютный адрес */
	image?: string
	noindex: boolean
	/** hreflang ru / en / x-default — у страниц с парой, при HREFLANG_ENABLED (с 14.12.2026 включён); у 404 и без пары — пусто */
	alternates: Alternate[]
}

/**
 * Head страницы без своей меты (блог) и после ухода со страницы — мета главной; в index.html те же значения
 * (при правке менять оба места, тест meta.test.ts)
 */
export const DEFAULT_META: PageMeta = SITE_META.home

/**
 * hreflang страницы `pathname` (docs/en-version-plan.md §2): у страницы с парой — ru, en и x-default (→ английская: немцу
 * или испанцу полезнее английский, СНГ закрывает ru); набор одинаков на обеих версиях — ссылки взаимные, адреса — те же,
 * что canonical (canonicalUrl). Без пары или без публичного домена — пусто. В head их включает HREFLANG_ENABLED
 * (data/enPages.ts) в headTags; тот же набор — xhtml:link в sitemap.xml (data/sitemap.ts)
 */
export function alternateLinks(pathname: string, siteUrl: string | undefined): Alternate[] {
	const base = basePath(pathname).replace(/[?#].*$/, '')
	if (!siteUrl || !hasPage(base, 'en')) return []
	const ru = canonicalUrl(base, siteUrl)!
	const en = canonicalUrl(pathIn(base, 'en'), siteUrl)!
	return [
		{ hreflang: LOCALE_TAGS.ru.lang, href: ru },
		{ hreflang: LOCALE_TAGS.en.lang, href: en },
		{ hreflang: 'x-default', href: en },
	]
}

/**
 * Теги head для страницы `page` по адресу `pathname`. null — страница меты не ставит: дефолты, без canonical и hreflang.
 * Язык, og:locale и og:site_name — по версии адреса. Английская версия открыта для индекса с этапа 6 (EN_INDEXED,
 * 14.12.2026): canonical на саму себя, у страниц с парой — hreflang; флаг false вернёт ей noindex и снимет hreflang.
 * Страница 404 (noindex в мете) — без canonical и hreflang в обеих версиях.
 * `origin` — запасная база для og:image, пока публичного домена нет (dev); на сервере пререндера её нет
 */
export function headTags(page: HeadMeta | null, pathname: string, siteUrl: string | undefined, origin?: string): HeadTags {
	const locale = localeOf(pathname)
	const notFound = !!page?.noindex
	const base = siteUrl ?? origin
	return {
		lang: LOCALE_TAGS[locale].lang,
		ogLocale: LOCALE_TAGS[locale].og,
		siteName: LOCALE_TAGS[locale].siteName,
		title: (page ?? DEFAULT_META).title,
		description: (page ?? DEFAULT_META).description,
		url: page && !notFound ? canonicalUrl(pathname, siteUrl) : undefined,
		image: page?.image && base ? new URL(page.image, base).href : undefined,
		noindex: notFound || (locale === 'en' && !EN_INDEXED),
		alternates: HREFLANG_ENABLED && page && !notFound ? alternateLinks(pathname, siteUrl) : [],
	}
}

/**
 * Сбор меты при пререндере (src/entry-server.tsx): эффекты на сервере не выполняются, поэтому useDocumentMeta сообщает
 * мету сюда прямо при рендере. На клиенте провайдера нет — значение null
 */
export const HeadReportContext = createContext<((page: HeadMeta) => void) | null>(null)

const escapeAttr = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const escapeText = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

/** Заменить content у мета-тега из шаблона; тега нет — ошибка сборки, а не тихо пропущенная мета */
function replaceMeta(html: string, attr: 'name' | 'property', key: string, content: string) {
	const re = new RegExp(`(<meta ${attr}="${key}" content=")[^"]*(")`)
	if (!re.test(html)) throw new Error(`В шаблоне index.html нет <meta ${attr}="${key}">`)
	return html.replace(re, `$1${escapeAttr(content)}$2`)
}

/**
 * HTML страницы для пререндера: head шаблона (dist/index.html) с мета страницы и отрендеренное приложение в #root.
 * `data-prerendered` — адрес, для которого собран HTML: main.tsx гидратирует, только если он совпал с адресом в браузере.
 * path = null (страница 404 — одна на любые адреса) — без атрибута: приложение рендерится заново, без гидратации
 */
export function documentHtml(template: string, page: { path: string | null; html: string; head: HeadTags }) {
	const { head } = page
	if (!template.includes('<div id="root"></div>')) throw new Error('В шаблоне index.html нет пустого <div id="root">')
	if (!/<html lang="[^"]*">/.test(template)) throw new Error('В шаблоне index.html нет <html lang="…">')
	let html = template.replace(/<html lang="[^"]*">/, `<html lang="${escapeAttr(head.lang)}">`)
	html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeText(head.title)}</title>`)
	html = replaceMeta(html, 'name', 'description', head.description)
	html = replaceMeta(html, 'property', 'og:locale', head.ogLocale)
	html = replaceMeta(html, 'property', 'og:site_name', head.siteName)
	html = replaceMeta(html, 'property', 'og:title', head.title)
	html = replaceMeta(html, 'property', 'og:description', head.description)

	const extra: string[] = []
	if (head.url) {
		extra.push(`<meta property="og:url" content="${escapeAttr(head.url)}" />`)
		extra.push(`<link rel="canonical" href="${escapeAttr(head.url)}" />`)
	}
	for (const a of head.alternates) extra.push(`<link rel="alternate" hreflang="${escapeAttr(a.hreflang)}" href="${escapeAttr(a.href)}" />`)
	if (head.image) extra.push(`<meta property="og:image" content="${escapeAttr(head.image)}" />`)
	if (head.noindex) extra.push('<meta name="robots" content="noindex" />')
	if (extra.length) html = html.replace('</head>', `  ${extra.join('\n  ')}\n</head>`)

	const attr = page.path === null ? '' : ` data-prerendered="${escapeAttr(page.path)}"`
	return html.replace('<div id="root"></div>', () => `<div id="root"${attr}>${page.html}</div>`)
}
