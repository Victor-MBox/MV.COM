import { createContext, use, useContext } from 'react'
import type { Bundle } from './bundle'
import { RU } from './ru'
import { loadEn } from './loadEn'
import { localeOf, localePath, hasPage } from './locale'

/**
 * Набор версии для компонентов (i18n/bundle.ts). Значение ставит App: снаружи страницы — для шапки, футера и окон,
 * и ещё раз внутри страницы — чтобы уходящая страница (AnimatePresence) доигрывала выход со своим языком. Без
 * провайдера — русский набор
 */
export const I18nContext = createContext<Bundle>(RU)

/** Набор для адреса: русский — сразу, английский — из чанка (use() ждёт его, если он ещё грузится) */
export function useLocaleBundle(pathname: string): Bundle {
	return localeOf(pathname) === 'en' ? use(loadEn()) : RU
}

/** Строки интерфейса, данные и язык текущей версии */
export function useI18n(): Bundle {
	return useContext(I18nContext)
}

/**
 * Ссылки внутри версии: `to(path)` — адрес страницы в текущей версии (нет перевода — русский адрес), `has(path)` — есть
 * ли у страницы версия на текущем языке (нет — ссылку прячут или помечают «in Russian», решает место ссылки)
 */
export function useLocalePath() {
	const { locale } = useI18n()
	return {
		to: (path: string) => localePath(path, locale),
		has: (path: string) => hasPage(path, locale),
	}
}
