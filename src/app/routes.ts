import { EN_PAGES } from '../data/enPages'
import { pathIn } from '../i18n/locale'

/** Все пути из <Routes> в App — тест home.test.ts проверяет по ним ссылки шапки */
export const ROUTE_PATHS = [
	'/',
	'/services',
	'/services/promotion',
	'/services/promotion/:offer',
	'/services/:offer',
	'/portfolio',
	'/portfolio/:slug',
	'/portfolio/:slug/inside',
	'/about',
	'/blog',
	'/blog/:slug',
	'/contacts',
	// Документы (data/legal.ts): три самостоятельные страницы, ссылки в футере и у чекбокса согласия
	'/privacy',
	'/personal-data-consent',
	'/cookies',
] as const

/**
 * Адреса английской версии: /en + путь страницы из EN_PAGES (data/enPages.ts). Отдельных <Route> у них нет — App рендерит
 * их теми же маршрутами по пути без префикса; /en + путь не из списка — страница 404
 */
export const EN_ROUTE_PATHS: string[] = EN_PAGES.map(path => pathIn(path, 'en'))
