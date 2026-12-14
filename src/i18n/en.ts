import type { Bundle } from './bundle'
import { UI_EN } from './ui.en'
import { HOME_EN } from '../data/home.en'
import { PROJECT_COPY_EN } from '../data/projects.en'
import { META_EN } from '../data/meta.en'
import { DIRECT_EN } from '../data/contacts.en'
import { ABOUT_EN } from '../data/about.en'
import { CATALOG_EN } from '../data/catalog.en'

/**
 * Набор английской версии — отдельный чанк: импортируется только динамически (loadEn.ts), русские посетители его не
 * скачивают. Статически этот файл и *.en.ts импортируют только тесты
 */
export const EN: Bundle = {
	locale: 'en',
	ui: UI_EN,
	home: HOME_EN,
	projects: PROJECT_COPY_EN,
	meta: META_EN,
	about: ABOUT_EN,
	catalog: CATALOG_EN,
	direct: DIRECT_EN,
}
