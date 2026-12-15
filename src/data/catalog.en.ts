import type { CatalogContent } from './catalog'
import { CATALOG_COPY_EN, CATALOG_GROUPS_EN, OFFERS_EN } from './offers.en'
import {
	AFTER_LAUNCH_EN,
	PRICE_NOTE_EN,
	PRICING_EN,
	PRICING_MODELS_EN,
	PRICING_PANEL_EN,
	SUPPORT_PACKAGES_EN,
	SUPPORT_TERMS_EN,
} from './pricing.en'
import { PROCESS_COPY_EN, PROCESS_EN } from './experience.en'
import { SERVICES_EN } from './services.en'

/**
 * Каталог услуг английской версии — пара CATALOG_RU (catalog.ts). FAQ нет (решение владельца 14.12.2026, как на
 * /en/contacts): раздел вопросов на /en/services и страницах услуг не выводится
 */
export const CATALOG_EN: CatalogContent = {
	offers: OFFERS_EN,
	groups: CATALOG_GROUPS_EN,
	copy: CATALOG_COPY_EN,
	subservices: SERVICES_EN,
	pricing: {
		// TODO (владелец): H2 блока цен и процесса
		title: { text: 'Pricing and terms', muted: 'and terms' },
		models: PRICING_MODELS_EN,
		panel: PRICING_PANEL_EN,
		agree: PRICING_EN.agree,
		factors: PRICING_EN.factors,
		scope: PRICING_EN.scope,
	},
	priceNote: PRICE_NOTE_EN,
	afterLaunch: AFTER_LAUNCH_EN,
	packages: SUPPORT_PACKAGES_EN,
	packageTerms: SUPPORT_TERMS_EN,
	process: {
		title: { text: 'How we’ll work on your project', muted: 'on your project' },
		steps: PROCESS_EN,
		lead: PROCESS_COPY_EN.lead,
		note: PROCESS_COPY_EN.note,
	},
	faq: [],
}
