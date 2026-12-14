import { createContext } from 'react'
import { SITE_META, canonicalUrl } from '../data/meta'
import type { PageMeta } from '../data/meta'

/** Мета страницы для useDocumentMeta: PageMeta и картинка для соцсетей (импорт из resources — станет абсолютным URL) */
export type HeadMeta = PageMeta & { image?: string }

/** Всё, что страница ставит в head: одинаково для пререндера (строкой) и для клиента (DOM) */
export type HeadTags = {
	title: string
	description: string
	/** canonical и og:url — только на публичном домене и не у noindex */
	url?: string
	/** og:image — абсолютный адрес */
	image?: string
	noindex: boolean
}

/**
 * Head страницы без своей меты (блог) и после ухода со страницы — мета главной; в index.html те же значения
 * (при правке менять оба места, тест meta.test.ts)
 */
export const DEFAULT_META: PageMeta = SITE_META.home

/**
 * Теги head для страницы `page` по адресу `pathname`. null — страница меты не ставит: дефолты, без canonical.
 * `origin` — запасная база для og:image, пока публичного домена нет (dev); на сервере пререндера её нет
 */
export function headTags(page: HeadMeta | null, pathname: string, siteUrl: string | undefined, origin?: string): HeadTags {
	const noindex = !!page?.noindex
	const base = siteUrl ?? origin
	return {
		title: (page ?? DEFAULT_META).title,
		description: (page ?? DEFAULT_META).description,
		url: page && !noindex ? canonicalUrl(pathname, siteUrl) : undefined,
		image: page?.image && base ? new URL(page.image, base).href : undefined,
		noindex,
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
	let html = template.replace(/<title>[^<]*<\/title>/, `<title>${escapeText(head.title)}</title>`)
	html = replaceMeta(html, 'name', 'description', head.description)
	html = replaceMeta(html, 'property', 'og:title', head.title)
	html = replaceMeta(html, 'property', 'og:description', head.description)

	const extra: string[] = []
	if (head.url) {
		extra.push(`<meta property="og:url" content="${escapeAttr(head.url)}" />`)
		extra.push(`<link rel="canonical" href="${escapeAttr(head.url)}" />`)
	}
	if (head.image) extra.push(`<meta property="og:image" content="${escapeAttr(head.image)}" />`)
	if (head.noindex) extra.push('<meta name="robots" content="noindex" />')
	if (extra.length) html = html.replace('</head>', `  ${extra.join('\n  ')}\n</head>`)

	const attr = page.path === null ? '' : ` data-prerendered="${escapeAttr(page.path)}"`
	return html.replace('<div id="root"></div>', () => `<div id="root"${attr}>${page.html}</div>`)
}
