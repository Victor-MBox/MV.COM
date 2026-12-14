import type { Headline } from '../components/sectionHead/SectionHead'
import { CATALOG_GROUPS, OFFERS } from './offers'
import type { CatalogGroup, Offer } from './offers'
import { AFTER_LAUNCH, PRICE_NOTE, PRICING, PRICING_MODELS, SUPPORT_PACKAGES, SUPPORT_TERMS } from './pricing'
import type { PricingModel, SupportPackage } from './pricing'
import { PROCESS, PROCESS_COPY } from './experience'
import type { ProcessStep } from './experience'
import { FAQ } from './faq'
import type { FaqItem } from './faq'
import { CATALOG_COPY, H2, PRICING_PANEL } from './home'
import { SERVICES } from './services'
import type { Service } from './services'

/** Подуслуга в аккордеоне «Стек и детали» страницы услуги: выводятся только название и строка */
export type SubService = Pick<Service, 'key' | 'title' | 'short'>

/**
 * Каталог услуг одной версии (i18n/bundle.ts): /services, страницы услуг, блок цен и процесс на главной. Русский —
 * CATALOG_RU из прежних констант (offers.ts, pricing.ts, experience.ts, faq.ts, home.ts, services.ts — те же объекты,
 * разметка не меняется), английский — CATALOG_EN (catalog.en.ts) того же типа: TypeScript не соберёт набор без поля
 */
export type CatalogContent = {
	/** Офферы версии; порядок массива — номер «услуга 0N» на карточке и в шапке страницы услуги */
	offers: Offer[]
	/** Группы каталога /services под H2; оглавление в шапке (CatalogIndex) — у каждой группы строка со счётчиком */
	groups: CatalogGroup[]
	/** Под сеткой каталога: оговорка про ориентиры, строка для агентств и подпись ссылки на их страницу */
	copy: { note: string; agencies: string; agenciesLink: string }
	/** Подуслуги по ключу (Offer.services) — «Что ещё делаю в этом направлении» */
	subservices: Record<string, SubService>
	/** Блок «Стоимость и условия работы» (PricingBlock): три формата, панель, «после запуска», почасовая ставка */
	pricing: {
		title: Headline
		models: PricingModel[]
		panel: { agree: string; factors: string; after: string; scope: string }
		agree: string[]
		factors: string[]
		scope: string
	}
	/** Единственное пояснение к стартовой цене на странице услуги */
	priceNote: string
	/** «После запуска» — если у оффера нет своего afterLaunch */
	afterLaunch: string
	/** Пакеты обслуживания и условия к ним — /services/support#packages */
	packages: SupportPackage[]
	packageTerms: string[]
	/** Процесс новой разработки (ProcessSteps по умолчанию): заголовок, шаги, вступление и условие под шагами */
	process: { title: Headline; steps: ProcessStep[]; lead: string; note: string }
	/** Все вопросы /services (#faq); пусто — раздела нет */
	faq: FaqItem[]
}

export const CATALOG_RU: CatalogContent = {
	offers: OFFERS,
	groups: CATALOG_GROUPS,
	copy: CATALOG_COPY,
	subservices: Object.fromEntries(SERVICES.map(s => [s.key, s])),
	pricing: {
		title: H2.pricing,
		models: PRICING_MODELS,
		panel: PRICING_PANEL,
		agree: PRICING.agree,
		factors: PRICING.factors,
		scope: PRICING.scope,
	},
	priceNote: PRICE_NOTE,
	afterLaunch: AFTER_LAUNCH,
	packages: SUPPORT_PACKAGES,
	packageTerms: SUPPORT_TERMS,
	process: { title: H2.process, steps: PROCESS, lead: PROCESS_COPY.lead, note: PROCESS_COPY.note },
	faq: FAQ,
}

/** Номер услуги «01»… в каталоге версии — по месту в `offers`: один и тот же на карточке и в шапке страницы */
export const offerNumberIn = (offers: Pick<Offer, 'key'>[], o: Pick<Offer, 'key'>) =>
	String(offers.findIndex(x => x.key === o.key) + 1).padStart(2, '0')
