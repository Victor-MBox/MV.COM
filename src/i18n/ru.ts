import type { Bundle } from './bundle'
import { UI_RU } from './ui.ru'
import { HOME } from '../data/home'
import { PROJECT_COPY } from '../data/projects'
import { RU_META } from '../data/meta'
import { ABOUT } from '../data/about'
import { CATALOG_RU } from '../data/catalog'

/** Набор русской версии — в основном бандле; значения — те же данные, что были в компонентах и src/data */
export const RU: Bundle = {
	locale: 'ru',
	ui: UI_RU,
	home: HOME,
	projects: PROJECT_COPY,
	meta: RU_META,
	about: ABOUT,
	catalog: CATALOG_RU,
	direct: null,
}
