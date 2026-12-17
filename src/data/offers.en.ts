import type { CatalogGroup, Offer } from './offers'
import { USD, SUPPORT_PACKAGES_EN } from './pricing.en'

/**
 * Услуги английской версии — пара OFFERS (offers.ts) того же типа (docs/en-version-plan.md §5, набор утверждён
 * владельцем 14.12.2026). Шесть офферов; порядок массива — номер «service 0N»: Web apps & dashboards (web-service),
 * Websites & landing pages (corporate — одна страница на сайт компании и лендинг, решение владельца 14.12.2026),
 * Interactive & promo projects (interactive), Integrations & APIs (integrations), Ongoing development & support (support),
 * White-label for agencies (agencies). Не переводятся: интернет-магазин, мобильные приложения, продвижение (SEO,
 * реклама, аналитика) и отдельная страница лендинга — их адреса в /en — 404.
 *
 * Названия и описания карточек — те же, что на главной /en (home.en.ts берёт их отсюда). Тексты — перевод русских без
 * новых фактов: ни сроков, ни гарантий, которых нет в русских данных. Убрано как российская специфика: 1С, 1С-Битрикс,
 * Битрикс24, amoCRM, Tilda, ссылки на мобильные приложения и магазин как услуги. FAQ не показывается (решение владельца
 * 14.12.2026: вопросы про договор и оплату ждут решения о форме работы с зарубежными) — `faq: []`. Категории — ключи
 * подборок кейсов (русские, не выводятся), как у русских офферов. Цены — USD из pricing.en.ts (черновик по курсу)
 */

/** Сторонние расходы — та же формулировка, что в PRICING_EN.agree */
const THIRD_PARTY = 'Domain, hosting, licenses and service fees'

/** Срок новых услуг не придумывается — как TERM_AFTER_SCOPE русской версии */
const TERM_AFTER_SCOPE = 'after we agree on the scope'

// TODO (владелец): вычитать тексты всех шести услуг (особенно объединённую «Websites & landing pages»)
export const OFFERS_EN: Offer[] = [
	{
		key: 'web-service',
		title: 'Web apps & dashboards',
		heading: 'Client portals and web apps for business',
		line: 'Client portals, admin panels and internal tools, from the data model to the interface.',
		lead: 'A service where your clients or staff work with orders, documents and other data. For a new product, we start by defining what goes into the first version.',
		forWhom: 'Startups, client portals, internal tools',
		priceFrom: USD.portal,
		prices: [
			{ label: 'Client portal', price: USD.portal },
			{ label: 'First product version', price: USD.product },
		],
		// Срок продукта не обещается: сначала согласуем функции первой версии
		term: 'after we agree on features',
		cta: 'Discuss your project',
		audience: [
			'You have a product idea and want to test it with real users, not a slide deck',
			'Your clients need a portal: orders, documents, statuses, subscriptions',
			'Your team tracks work in spreadsheets and chats, and that no longer scales',
		],
		// Русский пункт «Нужно приложение для App Store и Google Play — это отдельная услуга» убран: мобильных приложений в /en нет
		notFor: ['You need a team of five by Monday'],
		outcomes: [
			'A client portal: a space for your clients or staff with orders, documents and statuses',
			'A first product version (MVP): a standalone service to test the idea with real users. We rank features by priority: what goes in now and what comes later',
			'Sign-up, roles and permissions: who sees what and who can change it',
			'Subscriptions, payments and pricing plans, if the product is paid',
			'An admin panel where you manage users and content',
			'Notifications: email, Telegram and in-app',
			'An API that a mobile app can connect to later',
		],
		estimate: 'The price depends on who will use the service and which actions and integrations it needs.',
		priceFactors: ['The number of roles and user flows', 'Payments, subscriptions and third-party integrations', 'Load and security requirements'],
		notIncluded: [
			'A mobile app',
			'Load testing and security audits beyond the basics — as a separate task',
			'Support for the service’s users',
			THIRD_PARTY,
		],
		faq: [],
		services: ['saas', 'mvp', 'dashboard', 'laravel-app', 'laravel-api', 'database'],
		categories: ['Собственный продукт', 'SaaS', 'Веб-сервис'],
		tech: {
			stack: ['Laravel', 'PHP', 'MySQL', 'PostgreSQL', 'Redis', 'React', 'TypeScript', 'Laravel Reverb'],
			notes: [
				'Queues, a scheduler and WebSockets for live updates; tests for critical flows and CI before each release.',
				'Deployment to your VPS or cloud, logs and alerts, and an API for mobile clients documented in OpenAPI.',
			],
		},
	},
	{
		// Одна страница на русские «Сайт компании» и «Лендинг» (решение владельца 14.12.2026): /en/services/landing — 404
		key: 'corporate',
		title: 'Websites & landing pages',
		heading: 'Company websites and landing pages',
		line: 'Company websites and landing pages that load fast and are easy to update.',
		lead: 'A multi-page website for your company, or a single landing page for a service, product or event. You can update the texts and images yourself.',
		forWhom: 'Companies, services, products, events',
		priceFrom: USD.website,
		prices: [
			{ label: 'Website', price: USD.website },
			{ label: 'Landing page', price: USD.landing },
		],
		priceDetail:
			'A website at the starting price has three page types, one form and your ready materials; a landing page has up to six sections, one form and a conversion goal. Copywriting and content migration are estimated separately.',
		// TODO (владелец): срок — два из русских данных (сайт 4–6 недель, лендинг 2–3) одной строкой; на карточке не выводится
		term: '4–6 weeks for a website, 2–3 for a landing page',
		hideTermOnCard: true,
		cta: 'Discuss your website',
		audience: [
			'Your company has no website, or it’s built on a site builder and you’d rather not show it',
			'You have a website, but it brings no clients from search',
			'You need sections an editor will keep up to date: news, services, job openings',
			'You’re launching a product and need a page for your ads',
			'You’re announcing an event or a course',
		],
		// Русский пункт лендинга «Нужен каталог на сотни товаров — это уже магазин» убран: магазина в /en нет
		notFor: [],
		outcomes: [
			'Page types for your needs: about, services, portfolio, contacts, plus news and careers if needed',
			'A structure built around what people search for, not around your org chart',
			'A landing page built around one goal: the offer, answers to common questions and a contact form',
			'Content management: you edit texts, images, pages and news without a developer',
			'Every page loads fast and works on a phone, even on mobile data',
			'Contact forms that send inquiries to Telegram or your CRM with the traffic source; maps, messenger links and analytics',
			'Basic search engine setup; when you move from an old site, old URLs redirect to the new pages',
			'A how-to guide and a one-hour training session for your editor',
		],
		estimate: 'Before the estimate, we agree on page types, the amount of content, who prepares the materials and which integrations are needed.',
		priceFactors: [
			'The number of page types or landing page sections',
			'Ready-made design or design by me',
			'Extras: multiple languages, filterable catalogs, a client area, animation',
		],
		notIncluded: ['Copywriting, photos and video', 'Adding content beyond the agreed amount', 'Marketing and ad campaigns after launch', THIRD_PARTY],
		faq: [],
		services: ['corporate', 'landing', 'wp-theme', 'wp-plugin', 'gsap', 'micro'],
		categories: ['Корпоративный сайт', 'Лендинг'],
		tech: {
			stack: ['WordPress', 'PHP', 'Laravel', 'React', 'TypeScript', 'GSAP', 'SCSS', 'Vite'],
			notes: [
				'No site builders or heavy plugins: a custom theme, flexible editor blocks and custom post types.',
				'Basic SEO: meta tags, structured data and a sitemap; 301 redirects from old URLs when you move.',
				'Hosting and domain in your accounts; I set up backups and updates at launch. The code is in your repository from day one.',
			],
		},
	},
	{
		key: 'interactive',
		title: 'Interactive & promo projects',
		heading: 'Quizzes, promo games and interactive projects',
		line: 'Browser games, quizzes and promo sites that come alive on scroll.',
		lead: 'I build quizzes, tests, promo games and interactive scenarios. They help visitors pick a product, understand a service or learn by doing.',
		forWhom: 'Marketing, training, product',
		priceFrom: USD.quiz,
		prices: [
			{ label: 'Quiz', price: USD.quiz },
			{ label: 'Promo game', price: USD.promoGame },
		],
		term: TERM_AFTER_SCOPE,
		hideTermOnCard: true,
		cta: 'Discuss an interactive project',
		process: [
			{ step: '01', title: 'Goal and mechanics', text: 'We decide what the visitor should do and which mechanics fit.' },
			{ step: '02', title: 'Script and assets', text: 'We agree on questions, results, copy and graphics — ready-made or ordered separately.' },
			{ step: '03', title: 'Build and testing', text: 'I build it and test the flows on the agreed devices.' },
			{ step: '04', title: 'Launch and tracking', text: 'We launch and check event tracking: completions, results, inquiries.' },
		],
		audience: [
			'Recommending a product or service based on the visitor’s answers',
			'A test with a result: a level, a type or a recommendation',
			'Interactive learning for clients or staff',
			'A small browser game for a promo campaign',
			'Tasks, progress and achievements inside an existing product',
		],
		notFor: [],
		outcomes: [
			'Script and logic: questions, branching, scoring',
			'An interface from your design, or with a designer I bring in',
			'A responsive build for phones and desktops',
			'A result at the end: a recommendation, a score or a next step to contact you',
			'Agreed data handoff and analytics events',
			'Testing of the main flows before launch',
		],
		headings: {
			fit: { text: 'What we can build', muted: 'build' },
			price: { text: 'Pricing' },
			process: { text: 'How the work goes', muted: 'goes' },
		},
		formats: [
			{
				label: 'Quiz or test',
				price: USD.quiz,
				text: 'One scenario with questions and a result, using your ready copy and visuals; a responsive build and testing. Branching, calculations, CRM, sign-in and asset preparation are estimated per task.',
			},
			{
				label: 'Promo game',
				price: USD.promoGame,
				text: 'One core browser mechanic, ready graphics and copy, a simple end result and adaptation for the agreed devices. Several mechanics, characters, illustrations, voice-over, a back end and anti-fraud are a separate scope.',
			},
			{ label: 'Gamifying an existing product', text: 'Estimated individually after a review of the interface and goals.' },
		],
		formatsNote: 'Design and assets can be ordered separately.',
		estimate: 'For an estimate, I need a description of the mechanics, the state of your assets and the platform it will live on.',
		priceFactors: ['One mechanic or several scenarios', 'Ready assets or assets to prepare', 'Integrations: CRM, sign-in, back end'],
		notIncluded: ['Producing graphics, illustrations, voice-over and copy — estimated separately', 'Advertising and audience acquisition', THIRD_PARTY],
		faq: [],
		ctaLead: 'Describe the goal and the mechanics: what the visitor should do and get at the end. If you have mockups, send them.',
		// Ключи русских офферов (реклама и аналитика) — в /en их нет, ссылки скрываются (OfferPage, paths.has)
		// TODO (владелец): нужны ли в /en соседние услуги вместо рекламы и аналитики (например, web apps и websites)
		related: ['context', 'analytics'],
		services: ['interactive', 'gsap', 'micro', 'lottie'],
		categories: ['Интерактив'],
		tech: {
			stack: ['React', 'TypeScript', 'GSAP', 'Canvas'],
			notes: [
				'Custom code, no builders: you keep control of the logic, results and data. It embeds in your site as a page or a block.',
				'Animation on transform and opacity only, a lighter mode for low-end devices and reduced-motion support.',
			],
		},
	},
	{
		key: 'integrations',
		title: 'Integrations & APIs',
		heading: 'API integrations and automation',
		line: 'I connect CRMs, payments and messengers and automate routine work.',
		lead: 'I set up data exchange between your website, CRM, accounting system and other services. Inquiries, orders, stock levels and notifications move on their own, with less manual work.',
		forWhom: 'Sales teams and online services',
		priceFrom: USD.integration,
		priceDetail: 'For example, sending inquiries from one form to a CRM, with field validation and error logging. Two-way sync is estimated separately.',
		term: '1–2 weeks',
		cta: 'Discuss an integration',
		process: [
			{ step: '01', title: 'Checking the systems', text: 'I check access, connection options and the data to exchange.' },
			{ step: '02', title: 'Agreeing on the exchange', text: 'We define what data moves, in which direction and how often.' },
			{ step: '03', title: 'Build and testing', text: 'I set up the exchange and test the main scenarios, including failures on the other side.' },
			{ step: '04', title: 'Launch', text: 'I switch it on in production and hand over a description of the setup.' },
		],
		audience: [
			'Website inquiries are copied into the CRM by hand, and some get lost',
			'Stock and orders live separately in your store and your accounting system',
			'Someone builds the same report by hand every week',
		],
		notFor: ['You need a CRM rolled out from scratch and a sales team trained — I set up data exchange, not a full CRM rollout'],
		outcomes: [
			'Exchange between your website, CRM, accounting and other services, following an agreed map of what data moves and where',
			'Every inquiry lands in the CRM with its source and UTM tags, without duplicates',
			'Stock, prices and orders sync on a schedule or instantly',
			'If an external system is down, data waits in a queue and is resent once it’s back',
			'Telegram notifications: a new inquiry, a sync error, a daily report',
			'A transfer log: you see what was sent and where something failed',
		],
		estimate:
			'The starting price covers one agreed integration in one direction. For an estimate, I need the names of the systems, the list of data to transfer and their API docs; API availability and data volume affect the estimate.',
		priceFactors: [
			'The number of systems and the direction: one-way or two-way',
			'Whether the system has API documentation, and its limits',
			'Data volume and how often it needs updating',
		],
		headings: { process: { text: 'How we connect the systems', muted: 'the systems' } },
		notIncluded: ['Licenses and plans for the CRM, accounting and other third-party services', 'Setting up pipelines and workflows inside the CRM'],
		faq: [],
		// Без bitrix24-apps (приложения для Битрикс24)
		services: ['crm', 'api', 'complex', 'automation', 'bots'],
		categories: ['CRM-интеграция', 'Интеграции'],
		tech: {
			// Без amoCRM и Битрикс24 — российские CRM
			stack: ['Laravel', 'PHP', 'Node.js', 'Redis', 'REST', 'Telegram Bot API'],
			notes: [
				'A middleware service with queues and retries, so the exchange survives outages and dropped connections.',
				// Русская строка — про приложения и роботов Битрикс24; здесь — тот же подход без названия CRM
				'Integrations through REST APIs and webhooks, without changes to the core of the connected systems.',
			],
		},
	},
	{
		key: 'support',
		title: 'Ongoing development & support',
		heading: 'Ongoing website development and maintenance',
		line: 'Fixes, updates and new features for a live project, billed monthly or hourly.',
		lead: 'You can start with a single fix — say, repair a broken form and make sure inquiries arrive. For regular work, there are monthly plans with hours included.',
		forWhom: 'Owners of live websites',
		priceFrom: USD.task,
		prices: [{ label: 'One-off task', price: USD.task }],
		priceDetail: `The starting price covers one small task of up to an hour, including diagnosis and testing. If it takes longer, we agree on an estimate first. Maintenance — from ${SUPPORT_PACKAGES_EN[0].price} a month, plans below`,
		term: 'from a couple of days',
		hideTermOnCard: true,
		cta: 'Discuss your task',
		process: [
			{ step: '01', title: 'Getting to know the project', text: 'I study the task and how it’s currently built.' },
			{ step: '02', title: 'Estimate', text: 'I propose a list of work, the order and the cost.' },
			{ step: '03', title: 'Changes', text: 'I make the changes and show them on a staging copy when the project allows it.' },
			{ step: '04', title: 'Review and release', text: 'We review the result and move the approved changes to production.' },
		],
		audience: [
			'Your site is slow, breaks after updates or hasn’t been touched in a long time',
			'Your developer disappeared, and the work still needs doing',
			'You want someone to look after the site: updates, backups, monitoring',
		],
		// Русский пример — «Tilda или Wix»; Tilda — российский конструктор
		notFor: ['Your site runs on a builder like Wix — changes are made inside the builder itself'],
		outcomes: [
			'First, an audit: what’s broken, what’s risky, what can be faster — and a prioritized estimate',
			'Bug fixes and new features: sections, forms and integrations in an existing project',
			'Speed: the site opens before the visitor changes their mind',
			'Moving to new hosting or off another CMS, with redirects from old URLs and checks after the move',
			'Cleanup after a hack, patched vulnerabilities and regular updates',
			'Maintenance: uptime monitoring, backups and scheduled checks — on a plan',
		],
		outcomesLead: 'I take on tasks one at a time or as part of a plan with hours. What monthly maintenance covers and what uses up hours is explained under “Support plans.”',
		priceFactors: ['Code quality: a tidy project or a legacy of several contractors', 'A one-off task or a support plan', 'Urgency'],
		notIncluded: ['Hosting, domain and licenses', 'Copywriting, preparing images and marketing. Posting ready materials is covered by a plan with hours.'],
		headings: {
			outcomes: { text: 'Scope of work', muted: 'of work' },
			process: { text: 'How we get started', muted: 'get started' },
		},
		afterLaunch: 'For a month after delivery, I fix bugs related to the work I did — whatever your plan. After that: one-off tasks or one of the plans below.',
		faq: [],
		// Без bitrix-support и bitrix-components (1С-Битрикс)
		services: ['support', 'wp-speed', 'wp-migrate', 'wp-security', 'refactor', 'audit', 'testing', 'review'],
		categories: ['Поддержка', 'WordPress'],
		tech: {
			// Без 1С-Битрикса
			stack: ['WordPress', 'WooCommerce', 'Laravel', 'PHP', 'JavaScript', 'Nginx', 'Linux'],
			notes: [
				'Before any change: a backup and a staging copy. I work with other people’s code without touching the CMS core.',
				'Audit: Core Web Vitals, technical SEO, security and code. A report with priorities and an estimate.',
			],
		},
	},
	{
		key: 'agencies',
		title: 'White-label for agencies',
		heading: 'For agencies and studios',
		line: 'Front end, GSAP animation and back end to your designs and deadlines. White-label, in your repository',
		forWhom: 'Agencies, studios, production companies',
		priceFrom: USD.agencies,
		priceDetail: 'Or a fixed estimate per project',
		term: 'on your schedule',
		cta: 'Discuss working together',
		process: [
			{ step: '01', title: 'Materials and requirements', text: 'I study the mockups, the existing code and the team’s conventions.' },
			{ step: '02', title: 'Scope and schedule', text: 'We agree on tasks, dependencies and how work gets handed over.' },
			{ step: '03', title: 'Development', text: 'I work in the agreed repository and show progress along the way.' },
			{ step: '04', title: 'Review and handover', text: 'We go through the feedback, and I hand over the finished part of the project.' },
		],
		audience: [
			'The design is ready, and you need hands for the front-end build and animation by the deadline',
			'The project needs a back end or integrations, but your team is front-end only',
			'It’s a busy stretch: you need a developer for a project, not a new hire',
		],
		notFor: ['You need a designer or a copywriter — I can bring in people I work with, but that’s a separate estimate'],
		outcomes: [
			'Pixel-perfect to your mockups, on your stack or mine',
			'Scroll animation and interactive scenes in GSAP that hold 60 fps',
			'Code in your repository, following your conventions, with reviews',
			'White-label: the client talks to you, and I don’t publish the project without permission',
			'A weekly timesheet or a project estimate — whichever suits you',
		],
		priceFactors: [
			'The rate is fixed; I estimate the hours from the mockups before we start',
			'A fixed estimate — when the scope is clear up front',
			'Urgency and weekend work',
		],
		notIncluded: ['Design and copywriting', 'Talking to the end client — unless you ask me to'],
		afterLaunch: 'A one-month warranty on my work. You can keep the client’s support in-house or pass it to me — as one-off tasks or on a support plan.',
		faq: [],
		services: ['gsap', 'micro', 'lottie', 'interactive'],
		categories: ['Анимация', 'Субподряд'],
		tech: {
			stack: ['React', 'TypeScript', 'GSAP', 'ScrollTrigger', 'Framer Motion', 'Lottie', 'Canvas', 'Laravel', 'WordPress'],
			notes: [
				'Animation on transform and opacity only, a lighter mode for low-end devices and reduced-motion support.',
				// Русская строка — «созвоны по вашему расписанию»; в /en формат письменный и асинхронный (план §4 «Подача»)
				// TODO (владелец): формулировка про созвоны
				'I work in your repository and task tracker, in writing and asynchronously.',
			],
		},
	},
]

const pick = (keys: string[]) => keys.map(k => OFFERS_EN.find(o => o.key === k)).filter((o): o is Offer => !!o)

/** Каталог /en/services — две группы, как первые две русские (третья, продвижение, не переводится) */
export const CATALOG_GROUPS_EN: CatalogGroup[] = [
	{
		key: 'build',
		label: 'web apps and websites',
		title: { text: 'Web apps and websites', muted: 'and websites' },
		offers: pick(['web-service', 'corporate', 'interactive']),
	},
	{
		key: 'integrate',
		label: 'integrations and support',
		title: { text: 'Integrations and support', muted: 'and support' },
		offers: pick(['integrations', 'support']),
	},
]

/** Под сеткой каталога — пара CATALOG_COPY; строку для агентств берёт и главная /en */
export const CATALOG_COPY_EN = {
	note: 'Prices and timelines are guidelines. We agree on the scope and the final estimate before work starts.',
	agencies: 'For agencies and studios: white-label development from your designs or inside an existing codebase.',
	agenciesLink: 'Terms for agencies',
}
