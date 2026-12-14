import type { Headline } from '../components/sectionHead/SectionHead'
import type { MiniUiVariant } from '../components/miniUi/variants'

/**
 * Данные главной и общие строки, которые читают внутренние страницы. Всё, что есть в других файлах `src/data`,
 * берётся оттуда; здесь только новые строки. Пометка `TODO (владелец)` — текст, который владелец утверждает или меняет.
 * С 21.10.2026 главная собрана по ТЗ «содержание и коммерческая структура»: предложение → проекты → услуги → процесс →
 * стоимость → кратко о разработчике → вопросы → форма в футере
 */

// ---------- Общие строки ----------

/**
 * Факты для доказательства (content.md §4.1). С 21.10.2026 на главной не выводятся: «8 лет» ждёт подтверждения
 * владельца (хронология опыта по резюме в experience.ts начинается с декабря 2019), числа NoRandoms стоят в кейсе.
 * Данные не удалять
 */
export const PROOF = [
	{
		value: '8 лет',
		label: 'в разработке: от лендингов до собственного продукта',
	},
	// TODO (владелец): формулировку показать владельцу (ТЗ видео-рассказа §7.5); число — из metrics.visitors в projects.ts
	{
		value: '300–800',
		label: 'посетителей в день у NoRandoms без рекламного бюджета',
	},
]

// ---------- Hero ----------

export const NAME = 'Виктор Мацаков'

/** Первый экран (ТЗ §5): предложение — H1, имя — подписью над ним; акцент — одно выделение в H1 */
export const HERO = {
	eyebrow: { name: NAME, role: 'частный веб-разработчик' },
	title: 'Сайты и веб-сервисы для бизнеса',
	accent: 'для бизнеса',
	/** Строки H1 по макету «Hero 1b Прожектор»: три строки без переносов, акцент — целиком третья (тест сверяет с title) */
	lines: ['Сайты и', 'веб-сервисы', 'для бизнеса'],
	text: 'Создаю сайты компаний, интернет-магазины и личные кабинеты. Дорабатываю существующие проекты и подключаю внешние сервисы. Вы обсуждаете задачу напрямую со мной — от первой оценки до запуска.',
	note: 'До разработки согласуем состав работ, стоимость и сроки.',
	cta: 'Обсудить задачу',
	projects: 'Посмотреть проекты',
}

/** id секции проектов главной — на него ведёт «Посмотреть проекты» */
export const PROJECTS_ANCHOR = 'projects'

// ---------- Шапка (§4.1) ----------

/** Имя знака для aria-label логотипа (§4.1): в шапке стоит монограмма «VM.» (`components/logo`), текст не выводится */
export const WORDMARK = 'Victor Matsakov'

/** Ссылки шапки (§4.1); «Главная» — это логотип. Пути проверяются тестом по ROUTE_PATHS */
export const NAV = [
	{ label: 'Услуги', to: '/services' },
	{ label: 'Портфолио', to: '/portfolio' },
	{ label: 'Обо мне', to: '/about' },
	{ label: 'Контакты', to: '/contacts' },
]

/** Общая кнопка шапки — открывает модалку первого обращения */
export const HEADER_CTA = 'Обсудить задачу'

/** Ключи CONTACT_LINKS, для которых в шапке есть иконка */
export type SocialKey = 'github' | 'telegram' | 'max' | 'email' | 'linkedin' | 'whatsapp'

/**
 * Плавающая панель соцссылок справа (§4.3), сверху вниз; пустой массив выключает панель. С 22.10.2026 по просьбе
 * владельца — Telegram, MAX и почта (GitHub ушёл из панели, остался в футере и на /contacts). LinkedIn — в футере
 */
export const SOCIAL: SocialKey[] = ['telegram', 'max', 'email']

// ---------- Секции ----------

/** H2 секций главной — в каждом либо один акцент, либо один приглушённый хвост, либо ничего */
export const H2: Record<'projects' | 'services' | 'process' | 'pricing' | 'about' | 'faq', Headline> = {
	projects: { text: 'Проекты и моя роль в них', muted: 'и моя роль в них' },
	services: { text: 'С чем могу помочь', accent: 'помочь' },
	process: { text: 'Как пройдёт работа над проектом', muted: 'над проектом' },
	pricing: { text: 'Стоимость и условия работы', muted: 'и условия работы' },
	about: { text: 'Кто будет работать над вашим проектом', muted: 'над вашим проектом' },
	faq: { text: 'Вопросы до начала работы', accent: 'до начала работы' },
}

/** Строки под сеткой услуг (главная и /services); `more` — подпись блока ссылок на новые услуги (главная, ТЗ от 22.10.2026) */
export const CATALOG_COPY = {
	note: 'Ориентиры по стоимости и срокам. Состав работ и окончательную оценку согласуем до начала работ.',
	more: 'Также могу помочь',
	agencies: 'Для агентств и студий: подключаюсь к разработке по готовому дизайну или существующему проекту.',
	agenciesLink: 'Условия сотрудничества',
}

/** Кратко о разработчике (ТЗ §10): без чисел стажа и проектов, без полосы технологий */
export const ABOUT_BRIEF = {
	text: 'Я Виктор Мацаков, веб-разработчик. Проектирую интерфейсы, реализую клиентскую и серверную части, подключаю внешние сервисы и запускаю проекты. Помимо заказной разработки, создаю и развиваю NoRandoms — собственный сервис поиска напарников для игр.',
	link: 'Подробнее обо мне',
}

/** Индексы highlights главного кейса для карточки работы в «Примерах» страницы услуги: 17 000+ страниц и «Февраль 2026» */
export const CASE_FACTS = [0, 2]

// TODO (владелец): заголовок и метка футера-формы (макет «Футер - форма» от 20.10.2026); тексты формы — data/leadForm.ts
export const FOOTER = {
	title: 'Давайте работать вместе',
	label: 'новый проект',
} as const

/** Заголовки панели блока «Стоимость и условия работы»; `scope` — строка про область почасовой ставки (ТЗ от 22.10.2026) */
export const PRICING_PANEL = {
	agree: 'Что согласуем перед началом работ',
	factors: 'Что влияет на цену',
	after: 'после запуска',
	scope: 'почасовая ставка',
}

// ---------- Главная как набор версии (i18n/bundle.ts) ----------

/** Пункт меню шапки: путь — русский, ссылку на версию строит localePath (i18n/locale.ts) */
export type NavItem = { label: string; to: string }

/** Первый экран главной (HERO) */
export type HeroCopy = {
	eyebrow: { name: string; role: string }
	title: string
	accent: string
	/** Строки H1 по макету: без переносов, акцент — целиком последняя (тест сверяет с title) */
	lines: string[]
	text: string
	note: string
	cta: string
	projects: string
}

/**
 * Секции главной под hero по порядку. process, pricing и faq есть только в русской версии (их данные — experience.ts,
 * pricing.ts, faq.ts — без английской пары), format — только в английской (формат работы для зарубежных
 * работодателей и проектов, docs/en-version-plan.md §4)
 */
export type HomeSection = 'projects' | 'services' | 'process' | 'pricing' | 'format' | 'about' | 'faq'

/** Карточка услуги без цены — английская главная (набор утверждён владельцем 14.12.2026, план §5) */
export type ServiceCard = {
	key: string
	/** Мини-интерфейс карточки — композиция одного из русских офферов */
	visual: MiniUiVariant
	title: string
	line: string
	/** Страница услуги — русский путь (/services/web-service); ссылку на версию строит useLocalePath */
	to: string
}

/** «Как я работаю» — формат работы и языки (английская главная, план §4 «Подача») */
export type WorkFormat = {
	label: string
	title: Headline
	items: { title: string; text: string }[]
	/** Языки — честный уровень: английский начальный, русский родной */
	languages: { label: string; value: string }[]
}

/**
 * Главная и общие строки шапки и футера одной версии: русская — HOME (здесь, из констант выше), английская — HOME_EN
 * (home.en.ts) того же типа
 */
export type HomeContent = {
	name: string
	wordmark: string
	hero: HeroCopy
	nav: NavItem[]
	headerCta: string
	social: SocialKey[]
	sections: HomeSection[]
	h2: { projects: Headline; services: Headline; about: Headline }
	about: { text: string; link: string }
	footer: { title: string; label: string }
	/** Карточки услуг без цен; null — каталог офферов с ценами и страницами (OfferGrid, русская версия) */
	services: { cards: ServiceCard[]; agencies: string } | null
	/** Блок «Как я работаю»; null — его нет (русская главная: процесс и стоимость своими блоками) */
	format: WorkFormat | null
}

export const HOME: HomeContent = {
	name: NAME,
	wordmark: WORDMARK,
	hero: HERO,
	nav: NAV,
	headerCta: HEADER_CTA,
	social: SOCIAL,
	sections: ['projects', 'services', 'process', 'pricing', 'about', 'faq'],
	h2: { projects: H2.projects, services: H2.services, about: H2.about },
	about: ABOUT_BRIEF,
	footer: FOOTER,
	services: null,
	format: null,
}
