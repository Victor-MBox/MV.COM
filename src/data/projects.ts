import norandomsCover from '../resources/norandoms/cover.webp'
import rgsCover from '../resources/rgs/cover.webp'
import abrCover from '../resources/abr/cover.webp'
import xhumanCover from '../resources/xhuman/cover.webp'
import { NORANDOMS_STORY } from './caseStory'
import type { CaseStory } from './caseStory'
import { NORANDOMS_VIDEO } from './caseVideoNorandoms'
import { RGS_VIDEO } from './caseVideoRgs'
import { ABR_VIDEO } from './caseVideoAbr'
import { XHUMAN_VIDEO } from './caseVideoXhuman'
import { videoText, withVideoText } from './caseVideo'
import type { CaseVideo, CaseVideoText } from './caseVideo'
import type { StatRange } from '../components/stat/formatStat'
import type { PreviewKitKey } from '../components/floatingPreview/kits'

/**
 * Число без подтверждения (нет источника, даты замера или методики) хранится в данных, но публично не выводится:
 * в поле — чего не хватает. Убрать поле, когда владелец подтвердит показатель
 */
type Unconfirmed = { hidden?: string }

/** Ключи показателей NoRandoms: счётчики главы SEO видео-рассказа (data/caseVideoNorandoms.ts) */
export type NorandomsMetricKey = 'pages' | 'indexed' | 'top10' | 'visitors' | 'signups'
/** Ключи показателей «ЖК Несчастье»: счётчики финала видео-рассказа (data/caseVideoRgs.ts) */
export type RgsMetricKey = 'states' | 'games' | 'minutes'
/** Ключи показателей «АБР Право»: счётчики финала видео-рассказа (data/caseVideoAbr.ts) */
export type AbrMetricKey = 'queries' | 'pagespeed' | 'promo'
/** Ключи показателей xHuman: счётчики финала видео-рассказа (data/caseVideoXhuman.ts) */
export type XhumanMetricKey = 'scenes' | 'illustrations' | 'sections'
/** По ключу счётчики видео-рассказа берут значения из `metrics` проекта: сами числа хранятся только там */
export type MetricKey = NorandomsMetricKey | RgsMetricKey | AbrMetricKey | XhumanMetricKey

export type ProjectMetric = Unconfirmed & {
	/** Ключ для ссылок из сюжета кейса: значение хранится только здесь */
	key?: MetricKey
	label: string
	/** Число или диапазон [от, до] — «300–800» */
	value: number | StatRange
	prefix?: string
	suffix?: string
	decimals?: number
}

/** Факт для широкой карточки главного кейса: срок / объём / эффект */
export type ProjectFact = Unconfirmed & {
	value: string
	label: string
}

/** Место элемента на холсте обложки (px продукта: 720×450, на телефоне 400×250 — FloatingPreview) */
export type PreviewPlacement = {
	/** Левый верхний угол элемента */
	x: number
	y: number
	/** Ширина элемента; без неё — по содержимому (логотип, кнопки) */
	width?: number
	/** Масштаб элемента от левого верхнего угла; 1 — как в продукте */
	scale?: number
}

/**
 * Слой интерактивной обложки (FloatingPreview): настоящий элемент интерфейса продукта — живая вёрстка из набора
 * `kit` (components/floatingPreview/kits.tsx), не скриншот. Порядок в массиве — от дальнего слоя к ближнему (он же
 * порядок появления)
 */
export type PreviewLayer = PreviewPlacement & {
	/** Ключ элемента в наборе */
	element: string
	/** Что это за элемент — для тестов и документации; подпись для диктора — у сцены */
	name: string
	/** Глубина 0 (далеко) … 1 (близко): амплитуда параллакса, размах и скорость покачивания */
	depth: number
	/** Главная карточка композиции — самая крупная, остаётся на телефоне */
	main?: boolean
	/** Раскладка на телефоне; слой без неё на узкой сцене скрыт */
	phone?: PreviewPlacement
}

export type ProjectPreview = {
	/** Набор элементов продукта: стили, шрифты, вёрстка */
	kit: PreviewKitKey
	/** Подпись сцены для диктора (role="img") */
	label: string
	layers: PreviewLayer[]
}

/**
 * «91% в топ-10 Яндекса»: значение владельца от 28.10.2026, подтверждение — скриншоты Яндекс Вебмастера. Когда владелец
 * их загрузит — убрать поле `hidden` у показателя и факта и записать дату и источник
 */
const TOP10_HIDDEN = 'ждём скриншоты Яндекс Вебмастера от владельца'

/** Показатель можно выводить на сайте */
export const isPublic = (item: Unconfirmed) => !item.hidden

export type Project = {
	slug: string
	title: string
	/** Подзаголовок страницы кейса */
	tagline: string
	/** Тип проекта — подпись карточки на главной */
	kind: string
	/** Описание для карточки на главной: что за проект и моя роль, без чисел */
	summary: string
	/** Одна строка для карточки: что сделал → результат. Без чисел, числа — в highlights */
	line: string
	/**
	 * Факты широкой карточки портфолио (на ней — первые два подтверждённых) и карточки работы в «Примерах» услуги
	 * (индексы CASE_FACTS): у главного кейса три, у остальных — от двух. Числа — те же значения, что в `metrics` (тест сверяет)
	 */
	highlights?: ProjectFact[]
	client: string
	year: number
	role: string
	/** Срок в мета-строке карточки и шапке кейса; без него срок не выводится (у «АБР Право» убран по просьбе владельца) */
	duration?: string
	stack: string[]
	categories: string[]
	link?: string
	cover: string
	/**
	 * Интерактивная обложка широкой карточки на главной и в портфолио (ТЗ от 22.10.2026); без неё карточка показывает
	 * `cover`. В портфолио широкими идут главный кейс и проекты с `preview` (29.10.2026)
	 */
	preview?: ProjectPreview
	/**
	 * Сюжет страницы кейса (22.10.2026): главы слева, залипшие ноутбук и телефон справа с экранами продукта — `CaseStory`.
	 * Без него страница показывает обложку, «Коротко» и цифры
	 */
	story?: CaseStory
	/**
	 * Видео-рассказ страницы кейса (28.10.2026, ТЗ docs/norandoms-scroll-video-spec.md): главы слева, справа залипшее видео,
	 * которое прокрутка двигает кадр в кадр, — `CaseVideo`. Важнее `story`: без поля страница снова показывает `CaseStory`
	 */
	video?: CaseVideo
	/** «Коротко»: задача, что сделал, результат — по 2–3 предложения, без повторения цифр (кейс без сюжета) */
	task: string
	solution: string
	result: string
	/** Единственное место с числами на странице кейса, кроме строки в шапке */
	metrics: ProjectMetric[]
	featured?: boolean
	/** Статус в шапке, например «В продакшене» */
	status?: string
}

export const PROJECTS: Project[] = [
	{
		slug: 'norandoms',
		title: 'NoRandoms',
		tagline: 'Сервис поиска напарников для онлайн-игр. Собственный продукт: от проектирования до запуска и дальнейшего развития.',
		kind: 'Сервис поиска напарников для онлайн-игр',
		summary:
			'Собственный продукт. Спроектировал и разработал платформу: профили пользователей, поиск по предпочтениям, группы и общение. Продолжаю развивать сервис после запуска.',
		line: 'Платформа для геймеров с нуля: от идеи до продакшена в одиночку, аудитория из поиска без рекламы',
		highlights: [
			{ value: '17 000+', label: 'страниц под игры и форматы' },
			{ value: '91%', label: 'проиндексированных страниц в топ-10 Яндекса', hidden: TOP10_HIDDEN },
			{ value: 'Февраль 2026', label: 'запуск, развивается' },
		],
		client: 'Собственный продукт',
		year: 2026,
		role: 'Основатель, проектирование, дизайн и разработка',
		duration: 'Запуск в феврале, развивается',
		status: 'В продакшене',
		stack: [
			'PHP',
			'Laravel',
			'MySQL',
			'Laravel Reverb',
			'Alpine.js',
			'React',
			'Vite',
			'SCSS',
			'WebRTC',
			'Steam OpenID',
			'Telegram Bot API',
			'Nginx',
		],
		categories: ['Веб-разработка', 'Собственный продукт', 'SEO'],
		link: 'https://norandoms.team',
		cover: norandomsCover,
		preview: {
			kit: 'norandoms',
			label: 'Интерфейс NoRandoms: логотип, преимущества сервиса, карточка игры, анкета игрока и кнопки «Сбор пати» и «Анкеты игроков»',
			layers: [
				// Пункт полосы преимуществ первого экрана — дальний план, справа сверху
				{ element: 'benefit', name: 'Преимущество: встроенный голосовой чат', x: 366, y: 46, depth: 0.15 },
				// Логотип из сайдбара — слева сверху
				{ element: 'logo', name: 'Логотип NoRandoms', x: 30, y: 34, depth: 0.3, phone: { x: 226, y: 22, scale: 0.7 } },
				// Карточка игры из ленты главной — главная, слева
				{
					element: 'game',
					name: 'Карточка игры Counter-Strike 2',
					x: 44,
					y: 124,
					width: 250,
					depth: 0.5,
					main: true,
					phone: { x: 16, y: 16, width: 200 },
				},
				// Анкета игрока в игре — справа, чуть выше карточки игры
				{ element: 'player', name: 'Анкета игрока', x: 326, y: 110, width: 300, depth: 0.7 },
				// Кнопки первого экрана — ближний слой, внизу между карточками
				{ element: 'actions', name: 'Кнопки «Сбор пати» и «Анкеты игроков»', x: 214, y: 364, depth: 1, phone: { x: 106, y: 202, scale: 0.85 } },
			],
		},
		task: 'Игроки ищут напарников в Discord и случайных чатах и получают случайных людей. Нужен сервис, где подбор идёт по формату игры: время, голос, стиль, отношение к ошибкам. И вывести его в поиск без бюджета на рекламу.',
		solution:
			'Спроектировал и собрал платформу в одиночку: профили с предпочтениями и 13 фильтров, система совместимости, пати с чатом и голосом в браузере, вход через Steam, уведомления в Telegram. Параллельно построил SEO-ядро: страницы под каждую игру и формат генерируются из данных, с перелинковкой и автоматическими sitemap.',
		result: 'Проект запущен и развивается. На платформе работают профили пользователей, поиск напарников и инструменты общения.',
		// Свежий набор владельца от 28.10.2026 (ТЗ видео-рассказа §7.5): заменил 6 000+ пользователей, 18 000+ страниц,
		// 92% и 500+ посетителей. Счётчики главы SEO берут значения отсюда по `key`
		metrics: [
			{ key: 'pages', label: 'Страниц на сайте', value: 17000, suffix: '+' },
			{ key: 'indexed', label: 'Страниц в индексе', value: 5000, suffix: '+' },
			{ key: 'top10', label: 'Из них в топ-10 Яндекса', value: 91, suffix: '%', hidden: TOP10_HIDDEN },
			{ key: 'visitors', label: 'Посетителей в день', value: [300, 800] },
			{ key: 'signups', label: 'Регистраций в день без рекламы', value: [50, 70] },
		],
		story: NORANDOMS_STORY,
		video: NORANDOMS_VIDEO,
		featured: true,
	},
	// Второй кейс (ТЗ docs/rgs-case-page-spec.md, материалы — docs/rgs-scroll-video-spec.md, 29.10.2026). Факты — только
	// проверенные по коду игры (материалы §1.2, §1.3). `link` нет: game.rgs.ru не открывается, кнопки «Открыть сайт» нет;
	// `status` нет — проект завершён
	{
		slug: 'zhk-neschastye',
		title: 'ЖК Несчастье',
		tagline: 'Браузерная игра о страховых рисках для сайта Росгосстраха: игрок помогает жильцам дома и получает промокод на страховку.',
		kind: 'Промо-игра для сайта страховой компании',
		summary:
			'Игра для Росгосстраха: квартиры с бедами, поиск предметов, объяснения консультанта и промокод в финале. Разработал игру на React по макетам Figma — экраны, игровую логику и мобильную версию.',
		line: 'Игра о страховых рисках по макетам Figma: сотни экранов, поиск предметов и промокод в финале',
		// Те же значения, что в metrics (тест сверяет)
		highlights: [
			{ value: '300+', label: 'состояний экранов по макетам Figma' },
			{ value: '5', label: 'игр — по одной на страховой риск' },
		],
		// TODO (владелец): клиент (напрямую или через студию), роль, срок и год — материалы §5, вопросы 1–3
		client: 'Росгосстрах',
		year: 2025,
		role: 'Разработка игры на React по макетам Figma: экраны, игровая логика, мобильная версия',
		duration: 'Около двух месяцев',
		stack: ['React', 'React Router', 'Vite', 'SCSS', 'Lottie', 'framer-motion'],
		categories: ['Интерактив', 'Веб-разработка'],
		// Кадр сцены с консультантом 16:10 — «Примеры» услуги и соседние кейсы; на карточках главной и портфолио — живая сцена
		cover: rgsCover,
		preview: {
			kit: 'rgs',
			label: 'Интерфейс игры «ЖК Несчастье»: анимированный логотип Росгосстраха, флажок квартиры, подарок, консультант Росгосстраха с репликой «Случился перепад напряжения в электросети», панель «Помогите починить сгоревшую технику» с кнопкой «Помочь» и монетка-бонус',
			// Композиция — макет docs/prototypes/rgs-cover/ (ТЗ §6.4) плюс логотип из шапки игры (правка владельца 29.10.2026):
			// у картинок размер — width слоя, у вёрстки и логотипа — scale
			layers: [
				// Флажок квартиры со стартового экрана — дальний план, слева сверху
				{ element: 'flag', name: 'Флажок квартиры', x: 34, y: 26, width: 113, depth: 0.15 },
				{ element: 'gift', name: 'Подарок финала', x: 26, y: 214, width: 170, depth: 0.3, phone: { x: 22, y: 128, width: 100 } },
				// Консультант по пояс: низ немного уходит за край холста — так задумано. На телефоне правее и чуть меньше макета
				// (x 268, ширина 111): иначе крупная реплика закрыла бы лицо
				{ element: 'consultant', name: 'Консультант Росгосстраха', x: 486, y: 14, width: 197, depth: 0.45, phone: { x: 294, y: 8, width: 100 } },
				// Реплика консультанта — главная, хвост справа указывает на неё. На телефоне масштаб 0,78 вместо 0,7 макета: сцена
				// на экране 375 px — около 290 px, и при 0,7 текст выходил 9 px (правило — не мельче 10 px)
				{
					element: 'replica',
					name: 'Реплика консультанта',
					x: 176,
					y: 56,
					scale: 0.82,
					depth: 0.6,
					main: true,
					phone: { x: 8, y: 24, scale: 0.78 },
				},
				// Анимированный логотип из шапки игры (Lottie) — в свободном центре: между подарком и монеткой, над панелью;
				// на телефоне — под репликой
				{ element: 'logo', name: 'Анимированный логотип Росгосстраха', x: 196, y: 206, scale: 0.9, depth: 0.7, phone: { x: 134, y: 112, scale: 0.62 } },
				// Панель экрана: на телефоне скрыта — при scale меньше 0,7 текст мельче 10 px
				{ element: 'panel', name: 'Панель «Помогите починить сгоревшую технику»', x: 120, y: 324, scale: 0.72, depth: 0.8 },
				// На телефоне ниже и правее макета (196, 156) — над ней встал логотип
				{ element: 'coin', name: 'Монетка-бонус', x: 392, y: 196, width: 82, depth: 1, phone: { x: 210, y: 170, width: 69 } },
			],
		},
		task: 'Росгосстраху нужна была браузерная игра для сайта: объяснить страховые риски через сюжет, а не через текст полиса, и в финале выдать игроку промокод на страховку. Макеты всех экранов были готовы в Figma — их нужно было превратить в рабочую игру для компьютера и телефона.',
		solution:
			'Разработал игру на React по макетам Figma: экраны-состояния, поиск предметов на иллюстрациях, реплики персонажей, справочные карточки страховой и финал с промокодом. Каждый экран описан объектом в конфиге, у телефона — свои вертикальные фоны и координаты горячих зон.',
		result: 'Игрок проходит квартиры дома одну за другой, получает объяснения консультанта и справку Росгосстраха по каждому риску, а в финале — промокод на скидку. Вся логика игры работает в браузере, без серверной части.',
		// TODO (владелец): числа со слов владельца 29.10.2026 — материалы §5, вопрос 4 («более 300, может 400»; считать ли бонусную игру)
		metrics: [
			{ key: 'states', label: 'состояний экранов по макетам Figma', value: 300, suffix: '+' },
			{ key: 'games', label: 'игр — по одной на страховой риск', value: 5 },
			{ key: 'minutes', label: 'минут на всё прохождение', value: 5, prefix: '≈' },
		],
		video: RGS_VIDEO,
	},
	// Третий кейс (01.12.2026): лендинг юридического центра «АБР Право» под ключ — сайт, промо-ролик, реклама в Директе.
	// Материалы — ~/Desktop/Работа/АБР Право (только чтение): site/ — лендинг, promo/ — ролик на Remotion, реклама/ —
	// семантика и объявления Директа, portfolio-scroll/ — видео-рассказ. Числа 100+ и 95+ — со слов владельца 01.12.2026;
	// топ-3 — позиции рекламных объявлений в Директе, не органика (уточнение владельца 01.12.2026)
	{
		slug: 'abr-pravo',
		title: 'АБР Право',
		tagline: 'Лендинг юридического центра в Омске под ключ: дизайн, разработка, промо-ролик и реклама в Яндекс Директе.',
		kind: 'Лендинг и реклама для юридического центра',
		summary:
			'Сайт юридического центра в Омске под ключ: дизайн, вёрстка, отправка заявок на почту и в мессенджер, моушн-ролик о центре и запуск рекламы в Яндекс Директе.',
		line: 'Лендинг, промо-ролик и реклама в Директе под ключ: быстрый сайт и заявки на почту и в мессенджер',
		// Те же значения, что в metrics (тест сверяет)
		highlights: [
			{ value: '100+', label: 'запросов с рекламой в топ-3 Яндекса' },
			{ value: '95+', label: 'баллов Google PageSpeed' },
		],
		// Срока нет: «около месяца» владелец попросил убрать (01.12.2026)
		client: 'Юридический центр в Омске',
		year: 2026,
		role: 'Под ключ: дизайн, разработка, промо-ролик и реклама в Яндекс Директе',
		status: 'Сайт работает',
		stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Remotion', 'HLS', 'Яндекс Директ', 'Яндекс Метрика', 'SmartCaptcha'],
		categories: ['Лендинг', 'Веб-разработка', 'Контекстная реклама'],
		link: 'https://abr-pravo.ru',
		// Первый экран сайта 16:10 — «Примеры» услуг и соседние кейсы; на карточках главной и портфолио — живая сцена
		cover: abrCover,
		preview: {
			kit: 'abr',
			label: 'Интерфейс лендинга «АБР Право»: логотип, ответ формы «Заявка отправлена», карточка «Сколько стоит» с переключателем «Физлицам / Бизнесу» и ценами, кнопки «Записаться на консультацию» и «О нас за 47 секунд», кнопка мессенджера MAX',
			// У вёрстки размер — scale; главная — кнопка ролика: она остаётся на телефоне крупной (текст карточки цен на
			// узкой сцене вышел бы мельче 10 px)
			layers: [
				{ element: 'logo', name: 'Логотип «АБР Право»', x: 36, y: 30, scale: 1.2, depth: 0.1, phone: { x: 18, y: 18, scale: 1 } },
				{ element: 'sent', name: 'Ответ формы «Заявка отправлена»', x: 28, y: 84, width: 300, scale: 0.8, depth: 0.25 },
				{ element: 'price', name: 'Карточка «Сколько стоит»', x: 372, y: 22, scale: 0.78, depth: 0.4 },
				{ element: 'cta', name: 'Кнопка «Записаться на консультацию»', x: 36, y: 316, depth: 0.55, phone: { x: 18, y: 168, scale: 0.95 } },
				{
					element: 'video',
					name: 'Кнопка «О нас за 47 секунд»',
					x: 376,
					y: 296,
					scale: 1.15,
					depth: 0.75,
					main: true,
					phone: { x: 18, y: 78, scale: 1.15 },
				},
				{ element: 'max', name: 'Кнопка мессенджера MAX', x: 470, y: 376, depth: 1, phone: { x: 186, y: 12 } },
			],
		},
		task: 'Юридическому центру в Омске нужен был сайт, который приводит клиентов: человек с проблемой должен сразу понять, чем помогут, сколько это стоит и как записаться. И запуск рекламы, чтобы сайт начали находить.',
		solution:
			'Сделал под ключ: дизайн, лендинг на чистом HTML, CSS и JavaScript, отправку заявок на почту и в мессенджер с невидимой капчей, цели Метрики, моушн-ролик о центре на Remotion в двух форматах и рекламную кампанию в Яндекс Директе по услугам.',
		result: 'Сайт работает и быстро открывается даже на мобильном интернете, реклама в Директе показывается в топе выдачи Яндекса по запросам об услугах, заявки приходят на почту и в мессенджер.',
		metrics: [
			{ key: 'queries', label: 'запросов с рекламой в топ-3 Яндекса', value: 100, suffix: '+' },
			{ key: 'pagespeed', label: 'баллов Google PageSpeed', value: 95, suffix: '+' },
			{ key: 'promo', label: 'секунд — промо-ролик с озвучкой', value: 47 },
		],
		video: ABR_VIDEO,
	},
	// Четвёртый кейс (01.12.2026): промо-сайт xHuman, сделанный в студии Grids (в футере сайта «Сделано в Grids», автор
	// темы — Grids). Папки проекта нет — всё с живого xhuman.ru; роль и стек — со слов владельца. Числа посчитаны на живом
	// сайте 01.12.2026: сцены ScrollTrigger на главной (1920×1080), анимированные иллюстрации услуг, блоки страницы
	{
		slug: 'xhuman',
		title: 'xHuman',
		tagline: 'Промо-сайт технологической компании с большим количеством интерактивных анимаций. Реализовал frontend: сложные анимации по прокрутке, переходы и интерактивные элементы.',
		kind: 'Промо-сайт с интерактивными анимациями',
		summary:
			'Промо-сайт технологической компании, где почти каждый блок оживает при прокрутке. Реализовал frontend: сложные scroll-анимации на GSAP и ScrollTrigger, переходы и интерактивные элементы.',
		line: 'Frontend промо-сайта: анимации по прокрутке на GSAP, переходы и интерактив почти в каждом блоке',
		// Те же значения, что в metrics (тест сверяет)
		highlights: [
			{ value: '22', label: 'сцены на ScrollTrigger' },
			{ value: '7', label: 'анимированных иллюстраций' },
		],
		client: 'xHuman',
		// TODO (владелец): год — файлы темы на сайте от 14.04.2025, работа в Grids — 07.2024–03.2025
		year: 2025,
		role: 'Frontend в студии Grids: сложные scroll-анимации, переходы и интерактивные элементы',
		status: 'Сайт работает',
		stack: ['JavaScript', 'GSAP', 'GSAP ScrollTrigger', 'HTML', 'SCSS'],
		categories: ['Анимация', 'Лендинг', 'Веб-разработка'],
		link: 'https://xhuman.ru',
		// Первый экран сайта 16:10 — «Примеры» услуг и соседние кейсы; на карточках главной и портфолио — живая сцена
		cover: xhumanCover,
		preview: {
			kit: 'xhuman',
			label: 'Интерфейс промо-сайта xHuman: логотип, карточка кейса «до 45 млн», уведомления «Не знаем, как масштабироваться» и «Команда плохо отрабатывает лиды», курсоры «Маркетолог» и «Менеджер», кнопка «Оставить заявку»',
			// У картинок размер — width слоя, у вёрстки — scale. Главная — уведомление: оно остаётся на телефоне крупным
			// (подписи карточки кейса на узкой сцене вышли бы мельче 10 px)
			layers: [
				{ element: 'logo', name: 'Логотип xHuman', x: 30, y: 26, depth: 0.1, phone: { x: 14, y: 12, scale: 0.9 } },
				{ element: 'case', name: 'Карточка кейса «до 45 млн»', x: 36, y: 96, scale: 0.74, depth: 0.25 },
				{ element: 'manager', name: 'Курсор «Менеджер»', x: 604, y: 40, width: 94, depth: 0.35 },
				{ element: 'scale', name: 'Уведомление «Не знаем, как масштабироваться»', x: 392, y: 104, scale: 1.05, depth: 0.5 },
				{
					element: 'leads',
					name: 'Уведомление «Команда плохо отрабатывает лиды»',
					x: 372,
					y: 196,
					scale: 1.15,
					depth: 0.65,
					main: true,
					phone: { x: 70, y: 78, scale: 1.1 },
				},
				{ element: 'marketer', name: 'Курсор «Маркетолог»', x: 540, y: 282, width: 140, depth: 0.8, phone: { x: 252, y: 10, width: 120 } },
				{ element: 'cta', name: 'Кнопка «Оставить заявку»', x: 402, y: 360, scale: 0.9, depth: 1, phone: { x: 96, y: 168, scale: 0.9 } },
			],
		},
		task: 'Компании xHuman, внешней команде продаж, нужен был промо-сайт, который выделяется среди однотипных сайтов агентств: живой, с движением в каждом блоке, но быстрый и понятный. Сайт делала студия Grids, где я работал frontend-разработчиком.',
		solution:
			'Реализовал frontend: вёрстку на HTML и SCSS, сложные анимации по прокрутке на GSAP и ScrollTrigger — стопки уведомлений, ряды кейсов, иллюстрации услуг, подсветку текста, — переходы, слайдеры, интерактивные элементы и мобильную версию.',
		result: 'Сайт работает на xhuman.ru: почти каждый блок оживает при прокрутке и откатывается назад так же плавно, текст остаётся текстом, а сцены перестроены и под телефон.',
		metrics: [
			{ key: 'scenes', label: 'сцены на ScrollTrigger на одной странице', value: 22 },
			{ key: 'illustrations', label: 'анимированных иллюстраций услуг', value: 7 },
			{ key: 'sections', label: 'блоков на одной странице', value: 11 },
		],
		video: XHUMAN_VIDEO,
	},
]

/**
 * Все тексты проекта, которые видит посетитель, — для пары версий (i18n/bundle.ts, `projects[slug]`): карточки на главной
 * и в портфолио, шапка кейса, «Коротко», факты, подписи показателей, стек и видео-рассказ. Числа, ссылки, обложки, ролики
 * и тайминги — общие, из PROJECTS. Каждое поле обязательно: TypeScript не соберёт перевод без поля, а число фактов,
 * подписей и глав сверяет тест i18n. Категории не переводятся: это ключи для подборок на страницах услуг, а подписи
 * фильтров портфолио появятся только от восьми проектов (PortfolioPage, FILTERS_FROM)
 */
export type ProjectCopy = {
	title: string
	kind: string
	summary: string
	/** Подпись сцены живой обложки (preview.label); у проекта без preview — пустая строка */
	preview: string
	tagline: string
	line: string
	client: string
	role: string
	/** null — у проекта нет срока (или статуса): строка их пропускает */
	duration: string | null
	status: string | null
	task: string
	solution: string
	result: string
	/** Стек чипами — по порядку `stack` проекта (переводятся только названия сервисов: «Яндекс Директ» → Yandex Direct) */
	stack: string[]
	/** Факты карточки по порядку `highlights`: числа те же (тест), текстовое значение («Февраль 2026») — на языке версии */
	highlights: { value: string; label: string }[]
	/** Подписи показателей по ключу `metrics[].key` (полноту для проекта задаёт `satisfies` в файле перевода) */
	metrics: Partial<Record<MetricKey, string>>
	/** Тексты видео-рассказа; null — у проекта нет `video` */
	video: CaseVideoText | null
	/**
	 * Прежний сюжет с мокапами (CaseStory) — показывается, только если у проекта нет `video`, то есть сейчас нигде.
	 * null — сюжета в версии нет: без видео страница покажет короткий вариант (обложка, цифры, «Коротко», стек)
	 */
	story: CaseStory | null
}

const projectCopy = (p: Project): ProjectCopy => ({
	title: p.title,
	kind: p.kind,
	summary: p.summary,
	preview: p.preview?.label ?? '',
	tagline: p.tagline,
	line: p.line,
	client: p.client,
	role: p.role,
	duration: p.duration ?? null,
	status: p.status ?? null,
	task: p.task,
	solution: p.solution,
	result: p.result,
	stack: p.stack,
	highlights: (p.highlights ?? []).map(h => ({ value: h.value, label: h.label })),
	metrics: Object.fromEntries(p.metrics.flatMap(m => (m.key ? [[m.key, m.label]] : []))),
	video: p.video ? videoText(p.video) : null,
	story: p.story ?? null,
})

/** Тексты русской версии — из самих проектов; английская пара — PROJECT_COPY_EN (projects.en.ts) */
export const PROJECT_COPY: Record<string, ProjectCopy> = Object.fromEntries(PROJECTS.map(p => [p.slug, projectCopy(p)]))

/**
 * Готовые проекты по набору текстов: один объект на пару «проект + тексты». Видео-рассказ и живая обложка подписаны
 * на свои данные (эффекты CaseVideo зависят от `video`) — новый объект на каждый рендер перезапускал бы загрузку ролика
 */
const merged = new WeakMap<ProjectCopy, Project>()

/**
 * Проект с текстами версии: тексты заменяются переводом, числа, ссылки, обложки и ролик — прежние. У русской версии
 * значения те же, что в PROJECTS. Переведённого текста нет (поле из ProjectCopy пропущено в данных) — ошибка
 */
export function withCopy(p: Project, copy: ProjectCopy | undefined): Project {
	// Тексты русской версии собраны из самого проекта — он и есть результат
	if (!copy || copy === PROJECT_COPY[p.slug]) return p
	const ready = merged.get(copy)
	if (ready?.slug === p.slug) return ready
	const label = (key: MetricKey | undefined, fallback: string) => {
		if (!key) return fallback
		const s = copy.metrics[key]
		if (s === undefined) throw new Error(`Нет подписи показателя «${key}» проекта ${p.slug}`)
		return s
	}
	const project: Project = {
		...p,
		title: copy.title,
		kind: copy.kind,
		summary: copy.summary,
		preview: p.preview && { ...p.preview, label: copy.preview },
		tagline: copy.tagline,
		line: copy.line,
		client: copy.client,
		role: copy.role,
		duration: copy.duration ?? undefined,
		status: copy.status ?? undefined,
		task: copy.task,
		solution: copy.solution,
		result: copy.result,
		stack: copy.stack,
		highlights: p.highlights?.map((h, i) => ({ ...h, ...copy.highlights[i] })),
		metrics: p.metrics.map(m => ({ ...m, label: label(m.key, m.label) })),
		video: p.video && copy.video ? withVideoText(p.video, copy.video) : p.video,
		story: copy.story ?? undefined,
	}
	merged.set(copy, project)
	return project
}

export const PROJECT_CATEGORIES = Array.from(
	new Set(PROJECTS.flatMap(p => p.categories))
)

export function getProject(slug: string | undefined) {
	return PROJECTS.find(p => p.slug === slug)
}

/**
 * Соседние кейсы по кругу. Если проект один — оба undefined, чтобы не ссылаться на себя; если их два — только `next`:
 * «Предыдущий» и «Следующий» вели бы на один и тот же кейс
 */
export function getAdjacentProjects(slug: string) {
	const i = PROJECTS.findIndex(p => p.slug === slug)
	if (i === -1 || PROJECTS.length < 2) return { prev: undefined, next: undefined }
	const next = PROJECTS[(i + 1) % PROJECTS.length]
	const prev = PROJECTS[(i - 1 + PROJECTS.length) % PROJECTS.length]
	return { prev: prev === next ? undefined : prev, next }
}
