import { useContext, useEffect } from 'react'
import { SITE_URL } from '../data/meta'
import { HeadReportContext, headTags } from '../app/head'
import type { HeadMeta, HeadTags } from '../app/head'

/** Поставить или убрать (value = undefined) элемент head, найденный по селектору */
function setHead(selector: string, create: () => HTMLElement, attr: string, value: string | undefined) {
	const found = document.head.querySelector<HTMLElement>(selector)
	if (value === undefined) {
		found?.remove()
		return
	}
	const el = found ?? create()
	el.setAttribute(attr, value)
	if (!found) document.head.appendChild(el)
}

function meta(attr: 'name' | 'property', key: string, content: string | undefined) {
	const create = () => {
		const el = document.createElement('meta')
		el.setAttribute(attr, key)
		return el
	}
	setHead(`meta[${attr}="${key}"]`, create, 'content', content)
}

function canonical(href: string | undefined) {
	const create = () => {
		const el = document.createElement('link')
		el.rel = 'canonical'
		return el
	}
	setHead('link[rel="canonical"]', create, 'href', href)
}

function applyHead(tags: HeadTags) {
	document.title = tags.title
	meta('name', 'description', tags.description)
	meta('property', 'og:title', tags.title)
	meta('property', 'og:description', tags.description)
	meta('property', 'og:url', tags.url)
	canonical(tags.url)
	meta('property', 'og:image', tags.image)
	meta('name', 'robots', tags.noindex ? 'noindex' : undefined)
}

/**
 * Title, description, Open Graph, canonical и robots страницы — единственный механизм управления head на сайте; какие
 * теги и с чем — headTags (app/head.ts). В браузере хук ставит мету, пока страница смонтирована, а при уходе
 * возвращает дефолты (мета главной, без canonical): переходы по ссылкам и назад/вперёд меняют мету вместе со
 * страницей (страницы перемонтируются по pathname, AnimatePresence mode='wait'). Возврат именно к дефолтам, а не
 * к «прежним» значениям: в пререндеренном HTML «прежние» — мета той страницы, с которой посетитель вошёл на сайт.
 * При пререндере (entry-server.tsx) эффекты не выполняются — мета уходит в HeadReportContext прямо при рендере и
 * попадает в HTML страницы. `null` — страница меты не ставит (оффер не найден: мету ставит NotFoundPage внутри)
 */
export function useDocumentMeta(page: HeadMeta | null) {
	const report = useContext(HeadReportContext)
	if (report && page) report(page)

	const title = page?.title
	const description = page?.description
	const image = page?.image
	const noindex = !!page?.noindex

	useEffect(() => {
		if (!title || !description) return
		const { pathname, origin } = window.location
		applyHead(headTags({ title, description, image, noindex }, pathname, SITE_URL, origin))
		return () => applyHead(headTags(null, pathname, SITE_URL, origin))
	}, [title, description, image, noindex])
}
