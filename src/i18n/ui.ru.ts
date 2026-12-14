import { NBSP } from '../components/stat/formatStat'
import { CONTACTS } from '../data/contacts'
import type { Headline } from '../components/sectionHead/SectionHead'

/**
 * Строки интерфейса русской версии (этап 2 docs/en-version-plan.md): подписи кнопок и ссылок, aria-label, заголовки и
 * метки страниц, которые раньше стояли прямо в компонентах. Тексты контента — в src/data/*; здесь — то, что относится
 * к одному компоненту или странице. Английская пара — ui.en.ts того же типа `Ui`: TypeScript не даст забыть строку.
 * Значения — дословно прежние строки: русская разметка не изменилась ни в одном байте (проверка — code.md §9).
 *
 * Не вынесены (и остаются по-русски в обеих версиях): разметка продуктов клиентов — живые обложки
 * components/floatingPreview/<набор>/elements.tsx и интерфейс NoRandoms в «кейсе изнутри» (это сами продукты, как
 * ролики кейсов); «кейс изнутри» целиком (pages/portfolio/InsidePage, components/caseInside — план §4: позже), блог
 * (не переводится), документы (pages/legal — отложены, план §6) и прежний сюжет CaseStory (на сайте не показывается).
 *
 * Множественное число — Intl.PluralRules: формы — в функции рядом со строкой
 */

const ruPlural = new Intl.PluralRules('ru')
/** Форма слова по числу: one — 1, 21; few — 2–4, 22–24; many — 5–20, 25… */
const plural = (n: number, forms: { one: string; few: string; many: string }) => {
	const rule = ruPlural.select(n)
	return rule === 'one' ? forms.one : rule === 'few' ? forms.few : forms.many
}

export const UI_RU = {
	header: {
		skip: 'К содержанию',
		/** Первый пункт мобильного меню */
		home: 'Главная',
		toHome: (wordmark: string) => `${wordmark}, на главную`,
		nav: 'Основное меню',
		menu: 'Меню',
		openMenu: 'Открыть меню',
		closeMenu: 'Закрыть меню',
		social: 'Соцсети',
		email: 'Почта',
		/** Переключатель RU / EN: подпись для экранных дикторов — на языке версии, куда ведёт ссылка */
		locale: { label: 'English version', lang: 'en' },
	},
	/**
	 * Плашка на русских страницах для браузеров с нерусским языком (LanguageBanner) — по-английски: её читают те, кто
	 * русского может не знать. В английской версии плашки нет
	 */
	languageBanner: {
		label: 'Language',
		text: 'This site is available in English.',
		link: 'Switch to English',
		close: 'Close',
	},
	theme: {
		toLight: 'Включить светлую тему',
		toDark: 'Включить тёмную тему',
		light: 'Светлая тема',
		dark: 'Тёмная тема',
	},
	footer: {
		owner: 'Виктор Мацаков',
		legal: 'Документы',
	},
	modal: {
		close: 'Закрыть окно',
	},
	form: {
		close: 'Закрыть',
		trap: 'Не заполняйте это поле',
		sent: 'Отправлено',
	},
	/** Подписи курсора-ярлыка над карточками-ссылками (Box cursor) */
	cursor: {
		view: 'смотреть',
		open: 'открыть',
	},
	caseCard: {
		more: 'Посмотреть кейс',
		/** Пометка у карточки, чья страница кейса есть только по-русски (в русской версии не показывается) */
		inRussian: 'на русском',
		screenshot: (title: string) => `${title}: скриншот`,
	},
	workCard: {
		cover: (title: string) => `${title}: обложка кейса`,
	},
	caseVideo: {
		section: (title: string) => `Как устроен ${title}`,
		stack: 'Стек',
		markers: 'Что в кадре',
		counters: 'Результаты в цифрах',
		openSite: 'Открыть сайт',
		discuss: 'Обсудить похожий проект',
		loading: 'Видео загружается',
		counting: 'считаю время…',
		ready: 'Видео готово',
		left: (eta: string) => `осталось ≈${NBSP}${eta}`,
		mb: (mb: string) => `${mb}${NBSP}МБ`,
		of: (loaded: string, total: string) => `${loaded} из ${total}${NBSP}МБ`,
		/** Единицы оставшегося времени (videoMath formatEta) и десятичный знак мегабайт (formatMb) */
		units: { s: 'с', min: 'мин' },
		decimal: ',',
	},
	/** Надписи внутри мини-интерфейсов услуг (MiniUi) */
	miniUi: {
		cart: 'В корзину',
		ad: 'Реклама',
		go: 'Перейти',
		you: 'вы',
		me: 'я',
		form: 'Форма',
	},
	offerGrid: {
		label: 'Услуги',
		term: 'Срок',
	},
	discussRow: {
		links: 'смежные услуги',
	},
	pricing: {
		label: 'стоимость',
	},
	process: {
		label: 'как работаю',
	},
	/** Метки и ссылки секций главной */
	home: {
		projects: 'проекты',
		allProjects: 'Все проекты',
		services: 'услуги',
		allServices: 'Все услуги',
		about: 'обо мне',
		faq: 'вопросы',
		moreFaq: 'Другие вопросы',
	},
	notFound: {
		lines: ['Страницы', 'нет.'],
		text: 'Возможно, ссылка устарела или в адресе опечатка.',
		home: 'На главную',
		services: 'Услуги',
	},
	contacts: {
		label: 'контакты',
		// H1 и вступление — ТЗ от 21.10.2026, §7. Вступление зависит от готовности формы (ответ health, useFormVisible): пока
		// сервер не настроен, про форму не пишем. Что прислать — одна инструкция FORM_COPY.lead в панели заявки
		// (ТЗ по текстам и SEO от 21.10.2026), здесь не повторяется. Срок ответа стоит под формой, как везде
		title: { text: 'Обсудим вашу задачу', accent: 'вашу задачу' } as Headline,
		leadWithForm: 'Напишите в Telegram или отправьте сообщение через форму.',
		leadNoForm: 'Напишите в Telegram или на почту.',
		status: 'Открыт для проектов',
		/** Формат работы под статусом — без города и часового пояса (решение владельца от 20.10.2026) */
		place: CONTACTS.location,
		channelsLabel: 'каналы',
		// TODO (владелец): заголовки колонок и блока вопросов
		channels: { text: 'Как связаться' } as Headline,
		formLabel: 'заявка',
		faqLabel: 'вопросы',
		faq: { text: 'Вопросы до старта', muted: 'до старта' } as Headline,
		moreFaq: 'Другие вопросы',
		code: 'Код —',
		copy: (label: string) => `Скопировать ${label}`,
		copied: (label: string) => `${label} скопирован`,
		/** Подписи каналов; порядок и адреса — ContactsPage (решение владельца от 22.10.2026: MAX, почта, Telegram, телефон) */
		max: { value: 'Открыть чат', hint: 'Самый быстрый способ' },
		email: { label: 'E-mail', hint: 'Для описания задачи и материалов' },
		telegram: { hint: 'Если удобнее Telegram' },
		phone: { label: 'Телефон', hint: 'Для звонков' },
	},
	portfolio: {
		label: 'работы',
		// H1 и лид — ТЗ от 21.10.2026, §6 (карточки ведут на внутренние кейсы, поэтому без обещания «ссылки на работающие сайты»)
		title: { text: 'Проекты и моя роль в них', muted: 'и моя роль в них' } as Headline,
		lead: 'Что нужно было сделать, какие задачи я решал и что получилось в результате.',
		all: 'Все',
		projects: 'Проекты',
		filter: 'Фильтр по категории',
	},
	project: {
		label: 'кейс',
		portfolio: 'Портфолио',
		role: 'Моя роль: ',
		openSite: 'Открыть сайт',
		/**
		 * Пометка у «Открыть сайт ↗» в шапке и финале кейса: сайты клиентов — русские. В русской версии пометки нет (пусто),
		 * в английской — «in Russian» (Button note и hreflang="ru")
		 */
		siteNote: '',
		discuss: 'Обсудить похожий проект',
		more: 'Другие проекты',
		prev: '← Предыдущий',
		next: 'Следующий →',
		cover: (title: string) => `Обложка проекта ${title}`,
		metrics: 'Обложка и результаты в цифрах',
		briefLabel: 'коротко',
		stackLabel: 'техника',
		stackList: 'Стек проекта',
		// TODO (владелец): H2 секций кейса без сюжета; в каждом — не больше одного выделения
		brief: { text: 'Задача, решение и результат', muted: 'и результат' } as Headline,
		stack: { text: 'На чём построено' } as Headline,
		task: 'задача',
		solution: 'что сделал',
		result: 'результат',
	},
	services: {
		label: 'услуги',
		// Первый экран /services — тексты ТЗ «расширить услуги» от 22.10.2026, §4
		title: { text: 'Сайты, приложения и продвижение', accent: 'продвижение' } as Headline,
		lead: 'Разрабатываю сайты, приложения и интерактивные проекты, подключаю внешние системы и занимаюсь продвижением. Выберите задачу — на странице услуги описаны состав работ, стоимость и порядок сотрудничества.',
		index: 'Разделы каталога',
		indexLabel: 'в каталоге',
		/** «6 услуг», «2 услуги», «1 услуга» */
		count: (n: number) => `${n} ${plural(n, { one: 'услуга', few: 'услуги', many: 'услуг' })}`,
		faqLabel: 'вопросы',
		// Заголовок общего FAQ без числа пунктов (ТЗ от 22.10.2026, §10)
		faq: { text: 'Вопросы перед началом работы', accent: 'перед началом работы' } as Headline,
	},
	/** Страница услуги (OfferPage) и обзор продвижения (PromotionPage) */
	offer: {
		label: (n: string) => `услуга ${n}`,
		home: 'Главная',
		services: 'Услуги',
		all: 'Все услуги',
		price: 'стоимость',
		term: 'срок',
		// Заголовки разделов страницы услуги — ТЗ по текстам и SEO от 21.10.2026; в каждом — не больше одного выделения.
		// Свои заголовки («Когда это нужно», «Состав работ», «Форматы работы», «Как проходит запуск») — Offer.headings
		h2: {
			fit: { text: 'Для каких задач подходит', muted: 'подходит' },
			outcomes: { text: 'Состав проекта', muted: 'проекта' },
			price: { text: 'Стоимость и дополнительные работы', muted: 'и дополнительные работы' },
			packages: { text: 'Пакеты обслуживания', muted: 'обслуживания' },
			examples: { text: 'Примеры из этого направления', muted: 'из этого направления' },
			process: { text: 'Как проходит разработка', muted: 'разработка' },
			faq: { text: 'Вопросы перед заказом', muted: 'перед заказом' },
			tech: { text: 'Как это устроено технически', muted: 'технически' },
		} as Record<'fit' | 'outcomes' | 'price' | 'packages' | 'examples' | 'process' | 'faq' | 'tech', Headline>,
		labels: {
			fit: 'для кого',
			outcomes: 'состав',
			price: 'стоимость',
			packages: 'пакеты',
			examples: 'примеры',
			faq: 'вопросы',
			tech: 'техника',
		},
		fits: 'подходит',
		notFor: 'не подходит',
		rate: 'ставка',
		formats: 'форматы работы',
		start: 'стартовая стоимость',
		factors: 'от чего зависит оценка',
		notIncluded: 'не входит в стоимость',
		payment: 'формат оплаты',
		afterLaunch: 'после запуска',
		/** Формат оплаты — общий для разработки (content.md §4.2, п. 4); у продвижения свой (Offer.payment) */
		paymentText: 'По смете с оплатой по этапам или по часам — зависит от того, насколько объём понятен до старта.',
		perMonth: (price: string) => `${price} / месяц`,
		discussPackage: 'Обсудить пакет',
		packageTerms: 'Условия пакетов',
		allWorks: 'Все работы',
		stack: 'Стек',
		more: 'Что ещё делаю в этом направлении',
		hosting: 'Хостинг и передача',
		stackDetails: 'Стек и детали',
		/** Обзор продвижения: подпись сетки и секции, метка «с чего начать» */
		directions: 'Способы продвижения',
		startLabel: 'с чего начать',
	},
}

export type Ui = typeof UI_RU
