import { getOffer } from './offers'
import { SUPPORT_PACKAGES } from './pricing'

export type PageMeta = {
	title: string
	description: string
	/** Страница не для индекса (404): meta robots noindex, без canonical и og:url */
	noindex?: boolean
}

// ---------- Публичный адрес ----------

/**
 * Публичный адрес сайта без завершающего слэша — или undefined, если адрес не задан или не публичный (пусто,
 * localhost, loopback, не http(s)). Путь в адресе отбрасывается: роутер живёт в корне домена
 */
export function normalizeSiteUrl(raw: string | undefined): string | undefined {
	const value = raw?.trim()
	if (!value) return undefined
	try {
		const url = new URL(value)
		if (url.protocol !== 'https:' && url.protocol !== 'http:') return undefined
		if (/^(localhost|.+\.localhost|127(\.\d+){3}|0\.0\.0\.0|\[::1?\])$/.test(url.hostname)) return undefined
		return url.origin
	} catch {
		return undefined
	}
}

/**
 * Единственная настройка публичного адреса для canonical и og:url — переменная сборки VITE_SITE_URL
 * (`.env.production` — https://matsakov-victor.com, подтверждён владельцем 22.10.2026; пример — `.env.example`). Без переменной
 * (dev, тесты) адреса нет и canonical / og:url не выводятся: фиктивный или локальный canonical хуже, чем никакого.
 * Адрес не выводится из почты и не берётся из location — на dev и preview это localhost
 */
export const SITE_URL = normalizeSiteUrl(import.meta.env.VITE_SITE_URL)

/** Канонический адрес страницы: публичный домен + путь без query, hash и завершающего слэша; без домена — undefined */
export function canonicalUrl(pathname: string, siteUrl: string | undefined) {
	if (!siteUrl) return undefined
	return siteUrl + (pathname.replace(/\/+$/, '') || '/')
}

// ---------- Title и description ----------

/**
 * Title и description страниц — useDocumentMeta на странице. Дефолт для страниц без своей меты (кейс, блог) — те же
 * значения главной в index.html (при правке менять оба места). Главная, /services и /portfolio — ТЗ от 21.10.2026, §16;
 * «Обо мне», контакты и 404 — по содержанию страниц (ТЗ по текстам и SEO от 21.10.2026)
 */
/** Мета страницы кейса: название и тип проекта в title, строка карточки без чисел в description */
export function projectMeta(p: { title: string; kind: string; line: string }): PageMeta {
	const kind = p.kind.charAt(0).toLowerCase() + p.kind.slice(1)
	return {
		title: `${p.title}: ${kind} — Виктор Мацаков`,
		description: `${p.line}. Кейс: задача, что сделал и на чём построено.`,
	}
}

/** Мета страницы «кейс изнутри»: механики и стек в title, без чисел */
export function insideMeta(p: { title: string }): PageMeta {
	return {
		title: `Как устроен ${p.title}: механики и стек — Виктор Мацаков`,
		description: `Кейс изнутри: что реализовано в ${p.title}, как сделаны подбор, пати, чат и голос, SEO-страницы, и почему выбран стек Laravel, Reverb и WebRTC.`,
	}
}

export const SITE_META = {
	home: {
		title: 'Разработка сайтов и веб-сервисов — Виктор Мацаков',
		description:
			'Частный веб-разработчик Виктор Мацаков. Сайты компаний, интернет-магазины, личные кабинеты, интеграции и доработка существующих проектов. Работа напрямую.',
	},
	/** ТЗ «расширить услуги» от 22.10.2026, §11 */
	services: {
		title: 'Сайты, приложения и продвижение — Виктор Мацаков',
		description:
			'Разработка сайтов, мобильных приложений и интерактивных проектов. Интеграции API, SEO, Яндекс Директ и веб-аналитика. Работа по договору с Виктором Мацаковым.',
	},
	/** Обзор способов продвижения /services/promotion (ТЗ от 22.10.2026, §11) */
	promotion: {
		title: 'Продвижение сайтов: SEO, реклама и аналитика — Виктор Мацаков',
		description:
			'SEO-продвижение, контекстная реклама и настройка аналитики сайта. Помогу выбрать первый этап, согласовать работы и отслеживать обращения.',
	},
	portfolio: {
		title: 'Проекты и опыт разработки — Виктор Мацаков',
		description: 'Проекты Виктора Мацакова: что нужно было сделать, какие задачи он решал и что получилось в результате.',
	},
	/** ТЗ «реальный опыт на /about» от 21.10.2026 */
	about: {
		title: 'Виктор Мацаков — веб-разработчик PHP, Laravel и React',
		description:
			'Виктор Мацаков — full-stack разработчик. Опыт работы в веб-студиях, сайты на WordPress и 1С-Битрикс, сервисы на Laravel и интерфейсы на React. Проекты и моя роль в них.',
	},
	contacts: {
		title: 'Контакты: обсудить задачу — Виктор Мацаков',
		description:
			'Telegram, почта и телефон для обсуждения нового сайта, доработки или интеграции. Работа напрямую с разработчиком, ответ в течение рабочего дня.',
	},
	/** Документы (ТЗ «документы, согласия, cookie» от 22.10.2026, §11): title по ТЗ, description свои; индексируются */
	privacy: {
		title: 'Политика конфиденциальности — Виктор Мацаков',
		description:
			'Как обрабатываются персональные данные посетителей сайта: какие данные собирает форма обращения, для чего и на каком основании, кто их получает, сколько они хранятся и как отозвать согласие.',
	},
	consent: {
		title: 'Согласие на обработку персональных данных — Виктор Мацаков',
		description:
			'Текст согласия, которое посетитель даёт при отправке формы обращения: какие данные и действия, кто получает данные, срок действия согласия и порядок его отзыва.',
	},
	cookies: {
		title: 'Использование cookie — Виктор Мацаков',
		description:
			'Какие записи сайт сохраняет в браузере, зачем они нужны, сколько хранятся и как их удалить. Собственных cookie, аналитических и рекламных счётчиков на сайте нет.',
	},
	notFound: {
		title: 'Страница не найдена — Виктор Мацаков',
		description: 'Страницы по этому адресу нет: возможно, ссылка устарела или в адресе опечатка.',
		noindex: true,
	},
} satisfies Record<string, PageMeta>

/**
 * Мета, которая зависит от версии сайта (i18n/bundle.ts): страницы, у которых есть английская пара (data/enPages.ts), и
 * 404. Русская — RU_META (те же объекты SITE_META), английская — META_EN (meta.en.ts) того же типа. Мета страниц без
 * английской пары — SITE_META и OFFER_META; og:site_name и og:locale — LOCALE_TAGS (i18n/locale.ts)
 */
export type LocaleMeta = {
	home: PageMeta
	services: PageMeta
	about: PageMeta
	contacts: PageMeta
	portfolio: PageMeta
	notFound: PageMeta
	/** Мета страницы кейса по текстам проекта версии (название, тип, строка карточки) */
	project: (p: { title: string; kind: string; line: string }) => PageMeta
	/** Мета страницы услуги по ключу оффера версии (у каждого оффера каталога версии она есть — тест) */
	offer: (key: string) => PageMeta
}

export const RU_META: LocaleMeta = {
	home: SITE_META.home,
	services: SITE_META.services,
	about: SITE_META.about,
	contacts: SITE_META.contacts,
	portfolio: SITE_META.portfolio,
	notFound: SITE_META.notFound,
	project: projectMeta,
	offer: key => OFFER_META[key],
}

/** «От 150 000 ₽» — стартовая цена оффера из тех же данных, что бейджи и блок стоимости его страницы */
const startPrice = (key: string) => {
	const price = getOffer(key)?.priceFrom ?? ''
	return price.charAt(0).toUpperCase() + price.slice(1)
}

const agencies = getOffer('agencies')

/** Цена строки `prices[i]` оффера — «от 60 000 ₽» */
const price = (key: string, i: number) => getOffer(key)?.prices?.[i]?.price ?? ''

/** Цена формата `formats[i]` оффера — у SEO аудит и продвижение заданы форматами блока стоимости */
const format = (key: string, i: number) => getOffer(key)?.formats?.[i]?.price ?? ''

/** «от 35 000 ₽ / месяц» → «от 35 000 ₽ в месяц» для текста description */
const monthly = (p: string) => p.replace(' / месяц', ' в месяц')

/**
 * Title и description страниц услуг /services/:offer (ТЗ по текстам и SEO от 21.10.2026) по ключу оффера; H1 —
 * Offer.heading, короткое название карточки — Offer.title. Цены подставляются из offers.ts и pricing.ts, чтобы мета
 * не расходилась с видимой ценой. Описание обслуживания перечисляет направления услуги, а не состав базового пакета.
 * У каждого оффера мета есть (тест)
 */
export const OFFER_META: Record<string, PageMeta> = {
	corporate: {
		title: 'Разработка сайта компании — Виктор Мацаков',
		description: `Разработка сайта компании: страницы услуг, формы обращений, управление контентом и запуск. Работа напрямую с разработчиком. ${startPrice('corporate')}.`,
	},
	landing: {
		title: 'Разработка лендинга — Виктор Мацаков',
		description: `Разработка лендинга для услуги, продукта или мероприятия: структура, дизайн, формы и аналитика. Работа напрямую. ${startPrice('landing')}.`,
	},
	ecommerce: {
		title: 'Разработка интернет-магазина — Виктор Мацаков',
		description: `Разработка интернет-магазина: каталог, корзина, оплата и доставка. Состав проекта и подключения согласуем до начала работ. ${startPrice('ecommerce')}.`,
	},
	'web-service': {
		title: 'Разработка личных кабинетов и веб-сервисов — Виктор Мацаков',
		description:
			'Разработка личных кабинетов и веб-сервисов для клиентов и сотрудников. Функции первой версии, права доступа и подключения — под задачи проекта.',
	},
	/** ТЗ от 22.10.2026, §11 */
	integrations: {
		title: 'Интеграции API и автоматизация — Виктор Мацаков',
		description: `Обмен данными между сайтом, CRM, 1С и внешними сервисами. Заявки, заказы, остатки и уведомления. Интеграции ${getOffer('integrations')?.priceFrom ?? ''}.`,
	},
	support: {
		title: 'Доработка и обслуживание сайтов — Виктор Мацаков',
		description: `Доработка и техническое обслуживание сайтов: исправление ошибок, новые функции, резервные копии и контроль доступности. Обслуживание от ${SUPPORT_PACKAGES[0].price} в месяц.`,
	},
	agencies: {
		title: 'Сотрудничество с агентствами и студиями — Виктор Мацаков',
		description: `Фронтенд, анимации и бэкенд для агентств и студий: по готовому дизайну или в существующем проекте, белый лейбл, ваш репозиторий. ${agencies?.priceFrom ?? ''} или по смете.`,
	},
	// Пять услуг ТЗ «расширить услуги» от 22.10.2026, §11; цены — из prices/formats офферов (тест сверяет с видимыми)
	'mobile-apps': {
		title: 'Разработка мобильных приложений iOS и Android — Виктор Мацаков',
		description: `Разработка приложений для клиентов и сотрудников. Интерфейс, подключения и тестирование. ${startPrice('mobile-apps')} за одну платформу при готовых дизайне и API.`,
	},
	interactive: {
		title: 'Разработка квизов и промо-игр — Виктор Мацаков',
		description: `Квизы, тесты и интерактивные проекты для сайтов. Квиз ${price('interactive', 0)}, простая промо-игра ${price('interactive', 1)}. Сценарии, разработка и подключения под задачу.`,
	},
	seo: {
		title: 'SEO-продвижение и аудит сайта — Виктор Мацаков',
		description: `SEO-аудит и продвижение сайтов: запросы, структура, технические исправления и работа с содержанием. Аудит ${format('seo', 0)}, продвижение ${monthly(format('seo', 1))}.`,
	},
	context: {
		title: 'Настройка и ведение Яндекс Директа — Виктор Мацаков',
		description: `Контекстная реклама в Яндекс Директе: настройка ${price('context', 0)}, ведение ${monthly(price('context', 1))}. Объявления, цели и отчёты. Рекламный бюджет отдельно.`,
	},
	analytics: {
		title: 'Настройка веб-аналитики и Яндекс Метрики — Виктор Мацаков',
		description: `Настройка Метрики, целей и событий ${price('analytics', 0)}. Проверка форм и источников обращений, отслеживание заказов и электронная коммерция.`,
	},
}
