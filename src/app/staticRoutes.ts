import { localeOf } from '../i18n/locale'
import type { Locale } from '../i18n/locale'

/**
 * Как адрес отдаётся статикой из dist/ — те же правила, что в deploy/nginx/matsakov-victor.com.conf. Ими пользуются
 * пререндер (src/entry-server.tsx: куда писать 404 версии) и `vite preview` (плагин mvcom:prerender-preview в
 * vite.config.ts). Модуль без DOM и без Node API: его импортирует и конфиг Vite, и тесты
 */

/** Страница 404 версии: у английской своя — текст и <html lang="en"> в HTML сразу, до загрузки JS */
export const NOT_FOUND_FILES: Record<Locale, string> = {
	ru: '404.html',
	en: 'en/404.html',
}

/** Файл 404 для адреса: /en и /en/… — английский, остальное — русский */
export const notFoundFile = (pathname: string) => NOT_FOUND_FILES[localeOf(pathname)]

/** Последний сегмент пути с расширением (как path.extname: '.env' — не расширение) — это файл, а не страница */
function hasExtension(pathname: string) {
	const last = pathname.slice(pathname.lastIndexOf('/') + 1)
	return last.lastIndexOf('.') > 0
}

export type StaticRoute = { file: string; status: 200 | 404 }

/**
 * Ответ для адреса `pathname` (без query) по правилам nginx: страница — `<путь>/index.html` из пререндера (200); такого
 * файла нет — 404 своей версии (английской нет в сборке — русская). null — адрес не страница, отдать как есть: корень
 * (index.html), /api/ (прокси на обработчик формы) и файлы с расширением. `hasFile` — есть ли файл в dist/ (путь
 * относительно dist/, без ведущего слэша)
 */
export function staticRoute(pathname: string, hasFile: (file: string) => boolean): StaticRoute | null {
	if (pathname === '/' || pathname.startsWith('/api/') || hasExtension(pathname)) return null
	const page = `${pathname.replace(/^\/+|\/+$/g, '')}/index.html`
	if (hasFile(page)) return { file: page, status: 200 }
	const notFound = notFoundFile(pathname)
	return { file: hasFile(notFound) ? notFound : NOT_FOUND_FILES.ru, status: 404 }
}
