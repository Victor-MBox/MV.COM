import { EN_PAGES } from '../data/enPages'

/**
 * Две версии сайта (docs/en-version-plan.md §2): русская в корне, английская — под префиксом /en с теми же путями.
 * Язык берётся только из адреса — ни язык браузера, ни IP его не меняют (редиректов нет)
 */
export type Locale = 'ru' | 'en'

export const LOCALES: readonly Locale[] = ['ru', 'en']

/** Префикс английской версии */
export const EN_PREFIX = '/en'

/** Значения для <html lang>, hreflang, og:locale и og:site_name (app/head.ts) */
export const LOCALE_TAGS: Record<Locale, { lang: string; og: string; siteName: string }> = {
	ru: { lang: 'ru', og: 'ru_RU', siteName: 'Виктор Мацаков' },
	en: { lang: 'en', og: 'en_US', siteName: 'Victor Matsakov' },
}

/** Путь и хвост (?query, #hash) отдельно: '/services#faq' → ['/services', '#faq'] */
function splitPath(path: string): [string, string] {
	const i = path.search(/[?#]/)
	return i < 0 ? [path, ''] : [path.slice(0, i), path.slice(i)]
}

/** Язык адреса: /en и /en/… — английская версия, остальное — русская */
export function localeOf(pathname: string): Locale {
	const [path] = splitPath(pathname)
	return path === EN_PREFIX || path.startsWith(`${EN_PREFIX}/`) ? 'en' : 'ru'
}

/** Путь страницы без префикса языка: /en/about → /about, /en → /; русский адрес — как есть */
export function basePath(pathname: string): string {
	if (localeOf(pathname) === 'ru') return pathname
	const [path, tail] = splitPath(pathname)
	return (path.slice(EN_PREFIX.length).replace(/^\/*$/, '') || '/') + tail
}

/** Адрес страницы `path` (русский путь) в версии `locale`: ('/about', 'en') → /en/about, ('/', 'en') → /en */
export function pathIn(path: string, locale: Locale): string {
	if (locale === 'ru') return path
	const [p, tail] = splitPath(path)
	return (p === '/' ? EN_PREFIX : `${EN_PREFIX}${p}`) + tail
}

const trimSlash = (path: string) => path.replace(/\/+$/, '') || '/'

/** Есть ли у страницы версия на языке `locale`: русская есть у всех, английская — только у EN_PAGES (data/enPages.ts) */
export function hasPage(path: string, locale: Locale): boolean {
	if (locale === 'ru') return true
	return EN_PAGES.includes(trimSlash(splitPath(path)[0]))
}

/**
 * Ссылка на страницу `path` (русский путь) из версии `locale`: на эту же версию, если страница в ней есть, иначе — на
 * русскую (что делать со ссылкой на непереведённую страницу — пометка «in Russian» или скрыть — решает место ссылки)
 */
export function localePath(path: string, locale: Locale): string {
	return hasPage(path, locale) ? pathIn(path, locale) : path
}

/** Язык «другой» версии — для переключателя RU / EN */
export const otherLocale = (locale: Locale): Locale => (locale === 'ru' ? 'en' : 'ru')

/**
 * Пара адреса `pathname` в другой версии — для переключателя RU / EN и hreflang. С английской страницы — русская
 * (у русской версии есть всё); с русской — английская пара, а если перевода нет — английская главная. Страница 404
 * ведёт на главную другой версии: английский адрес не из EN_PAGES — это 404 (так и `en/404.html`, пререндеренная по
 * служебному адресу), русский неизвестный адрес пары не имеет и уже ведёт на /en
 */
export function alternatePath(pathname: string): string {
	const locale = localeOf(pathname)
	const base = trimSlash(splitPath(basePath(pathname))[0])
	if (locale === 'en') return hasPage(base, 'en') ? base : '/'
	return hasPage(base, 'en') ? pathIn(base, 'en') : EN_PREFIX
}
