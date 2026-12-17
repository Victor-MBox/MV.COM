import type { PricingModel, SupportPackage } from './pricing'
import { PACKAGES_PATH } from './pricing'

/**
 * Цены английской версии — пара pricing.ts (docs/en-version-plan.md §5, решение владельца 14.12.2026). Черновик: рублёвые
 * цены русской версии пересчитаны по курсу ЦБ РФ на 14.12.2026 — 82,7937 ₽ за $1 (курс установлен 12.12.2026,
 * действует по 14.12) и округлены: проекты от $1,000 — до $100, до $1,000 — до $50, помесячно и почасово — до $5.
 * Итоговые цифры владелец ставит вручную (ориентиры зарубежного рынка — план §5). Разницу с рублёвыми ценами на сайте
 * не объясняем. В description меты цен нет — они черновые
 */
export const USD = {
	// TODO (владелец): сайт компании — 150 000 ₽ → $1,812
	website: 'from $1,800',
	// TODO (владелец): лендинг — 50 000 ₽ → $604 (цена с 17.12.2026, курс прежний)
	landing: 'from $600',
	// TODO (владелец): личный кабинет — 150 000 ₽ → $1,812
	portal: 'from $1,800',
	// TODO (владелец): первая версия продукта — 300 000 ₽ → $3,623
	product: 'from $3,600',
	// TODO (владелец): интеграция — 28 000 ₽ → $338
	integration: 'from $350',
	// TODO (владелец): квиз — 60 000 ₽ → $725
	quiz: 'from $700',
	// TODO (владелец): промо-игра — 200 000 ₽ → $2,416
	promoGame: 'from $2,400',
	// TODO (владелец): разовая задача — 3 000 ₽ → $36.23 (цена с 17.12.2026, курс прежний); округлена до $5, как почасовая работа
	task: 'from $35',
	// TODO (владелец): ставка — 2 500 ₽ / час → $30.20 (доработки, превышение часов пакета; цена с 17.12.2026, курс прежний)
	hourly: '$30 / hour',
	// TODO (владелец): ставка для агентств — 1 800 ₽ / час → $21.74 (с 17.12.2026, курс прежний)
	agencies: '$20 / hour',
	// TODO (владелец): пакеты обслуживания в месяц — 3 000 / 10 000 / 24 000 ₽ → $36 / $121 / $290. Базовый поднят до $55
	// для зарубежного рынка (решение владельца 17.12.2026), два других по курсу
	basic: '$55',
	edits: '$120',
	growth: '$290',
}

/** Пакеты обслуживания — пара SUPPORT_PACKAGES: те же ключи, состав и лимиты часов; без сроков реакции и графика */
export const SUPPORT_PACKAGES_EN: SupportPackage[] = [
	{
		key: 'basic',
		label: 'Basic maintenance',
		price: USD.basic,
		text: 'Uptime monitoring, backup checks, domain and SSL renewal tracking and one scheduled check; up to 30 minutes of scheduled maintenance a month. New features and content edits aren’t included.',
	},
	{
		key: 'edits',
		label: 'Maintenance and edits',
		price: USD.edits,
		text: 'Basic maintenance plus up to 2 hours of agreed tasks: content, small fixes and interface changes.',
	},
	{
		key: 'growth',
		label: 'Ongoing development',
		price: USD.growth,
		text: 'Basic maintenance plus up to 6 hours of agreed development tasks. Larger tasks are estimated first and split into stages.',
	},
]

/** Условия рядом с пакетами — пара SUPPORT_TERMS */
export const SUPPORT_TERMS_EN = [
	'The basic plan is for a small, stable website, after I’ve reviewed it.',
	'Initial setup of monitoring and backups, getting to know someone else’s project, major updates and emergency recovery are estimated separately.',
	'Hosting, domain, licenses and paid services are billed separately.',
	`Development hours come on top of basic maintenance time. Diagnostics use these hours. Extra time is billed at ${USD.hourly} once agreed.`,
	'Automated monitoring doesn’t mean someone is on call around the clock.',
]

/** Пояснение к стартовой цене на странице услуги — пара PRICE_NOTE */
export const PRICE_NOTE_EN = 'This is a starting price. We agree on the scope, timeline and final price before work begins.'

/** Три формата работы блока «Pricing and terms» — пара PRICING_MODELS */
export const PRICING_MODELS_EN: PricingModel[] = [
	{
		key: 'fix',
		label: 'Fixed-scope project',
		price: 'Based on the agreed scope',
		text: 'For new development with a clear scope. Before we start, we agree on the list of work, the cost, the timeline and the payment schedule. Extra tasks are estimated separately.',
		cta: 'Discuss a project',
	},
	{
		key: 'hourly',
		label: 'Hourly work',
		price: USD.hourly,
		text: 'For individual tasks and projects where the list of work changes. Before starting, we agree on the task and a time estimate; when it’s done, I send a report.',
		cta: 'Discuss a task',
	},
	{
		key: 'maintenance',
		label: 'Maintenance',
		// Цена — младший пакет, как у русского формата
		price: `from ${SUPPORT_PACKAGES_EN[0].price} / month`,
		text: 'For a small website: uptime and backup monitoring and scheduled checks. Development work is billed separately or comes with a plan’s hours.',
		cta: 'See plans',
		to: PACKAGES_PATH,
	},
]

/**
 * Панель блока цен — пара PRICING. У `scope` нет второй фразы русской версии («Продвижение и реклама оцениваются
 * отдельно»): продвижения в английской версии нет (план §5)
 */
export const PRICING_EN = {
	agree: [
		'Pages, features and the integrations you need.',
		'Who prepares copy, images and other materials.',
		'Cost, timeline and payment schedule.',
		'Third-party costs: domain, hosting, licenses and service fees.',
		'Access, handover and how we work after launch.',
	],
	factors: ['the number of different page types', 'whether the design starts from scratch', 'integrations with external systems', 'deadlines'],
	scope: 'Hourly billing is for development tasks and updates.',
}

/** Заголовки панели — пара PRICING_PANEL (home.ts) */
export const PRICING_PANEL_EN = {
	agree: 'What we agree on before work starts',
	factors: 'What affects the price',
	after: 'after launch',
	scope: 'hourly rate',
}

/** «После запуска» — пара AFTER_LAUNCH */
export const AFTER_LAUNCH_EN =
	'For a month after delivery, I fix bugs related to the work I did. New features and changes to the agreed scope are estimated separately. After that, you can come back with one-off tasks or agree on ongoing support.'
