import type { AbrMetricKey, NorandomsMetricKey, ProjectCopy, RgsMetricKey, XhumanMetricKey } from './projects'
import { NORANDOMS_VIDEO_EN } from './caseVideoNorandoms.en'
import { RGS_VIDEO_EN } from './caseVideoRgs.en'
import { ABR_VIDEO_EN } from './caseVideoAbr.en'
import { XHUMAN_VIDEO_EN } from './caseVideoXhuman.en'

/**
 * Проекты английской версии — пара PROJECT_COPY (projects.ts) того же типа: карточки на главной и в портфолио, шапка
 * кейса, факты, подписи показателей, стек и видео-рассказ (caseVideo*.en.ts). Российским клиентам — строка контекста,
 * у названий — транслитерация и смысл, где он важен (план §4). Обложки и ролики — живая вёрстка и записи продуктов
 * на русском; подписи для диктора об этом говорят. Числа — те же, что в `metrics` и `highlights` русской версии (тест i18n),
 * их вид («17,000+») задаёт язык версии (formatStat). Ключи — slug из PROJECTS (тест data.test.ts).
 *
 * Клиент, срок и статус стоят в строках кейса как есть, без перевода в нижний регистр (у русской версии — со строчной):
 * имена собственные пишутся с заглавной — «Rosgosstrakh», «February». Роль на странице кейса — после «My role:» со строчной
 */
// TODO (владелец): тексты карточек и шапок кейсов
export const PROJECT_COPY_EN: Record<string, ProjectCopy> = {
	norandoms: {
		title: 'NoRandoms',
		kind: 'Teammate finder for online games',
		summary:
			'My own product. I designed and built the platform: player profiles, matching by preferences, parties and chat. I keep developing it after launch.',
		preview: 'NoRandoms interface (in Russian): logo, a service benefit, a game card, a player profile and the party and profile buttons',
		tagline: 'A service for finding teammates in online games. My own product, from the first design to launch and beyond.',
		line: 'A platform for gamers built solo, from idea to production, with an audience from search and no ads',
		client: 'my own product',
		role: 'Founder, product and UI design, development',
		duration: 'launched in February, still growing',
		status: 'In production',
		task: 'Players look for teammates on Discord and in random chats and end up with random people. The service had to match players by how they play: schedule, voice chat, style, attitude to mistakes. And it had to reach people through search, with no ad budget.',
		solution:
			'I designed and built the platform on my own: profiles with preferences and 13 filters, a compatibility system, parties with chat and voice in the browser, Steam sign-in and Telegram notifications. Alongside it, I built the SEO core: pages for every game and play style are generated from data, with internal links and automatic sitemaps.',
		result: 'The project is live and growing. Player profiles, teammate search and communication tools all work on the platform.',
		stack: ['PHP', 'Laravel', 'MySQL', 'Laravel Reverb', 'Alpine.js', 'React', 'Vite', 'SCSS', 'WebRTC', 'Steam OpenID', 'Telegram Bot API', 'Nginx'],
		highlights: [
			{ value: '17 000+', label: 'pages for games and play styles' },
			{ value: '91%', label: 'of indexed pages in Yandex’s top 10' },
			{ value: 'February 2026', label: 'launched, still growing' },
		],
		metrics: {
			pages: 'Pages on the site',
			indexed: 'Pages in the index',
			top10: 'Of those, in Yandex’s top 10',
			visitors: 'Visitors a day',
			signups: 'Sign-ups a day with no ads',
		} satisfies Record<NorandomsMetricKey, string>,
		video: NORANDOMS_VIDEO_EN,
		// Сюжет с мокапами (CaseStory) не переведён: у NoRandoms есть видео, и сюжет не показывается (решение — у владельца)
		story: null,
	},
	// TODO (владелец): клиент (напрямую или через студию), роль, срок и год — те же открытые вопросы, что у русского кейса
	'zhk-neschastye': {
		title: 'ZhK Neschastye',
		kind: 'Promo game for an insurance company',
		summary:
			'A game for Rosgosstrakh, one of Russia’s largest insurers. The name means “Misfortune Residences”: players fix trouble in apartments, find items and get a promo code at the end. I built it in React from Figma designs: screens, game logic and the mobile version.',
		preview: 'ZhK Neschastye game interface (in Russian): animated Rosgosstrakh logo, an apartment flag, a gift, a consultant with a hint, a “help fix it” panel and a bonus coin',
		tagline:
			'A browser game about insurance risks for Rosgosstrakh, one of Russia’s largest insurers. The name means “Misfortune Residences”: the player helps the residents of a building and gets an insurance promo code.',
		line: 'A game about insurance risks from Figma designs: hundreds of screens, a search for items and a promo code at the end',
		client: 'Rosgosstrakh',
		role: 'Game development in React from Figma designs — screens, game logic and the mobile version',
		duration: 'about two months',
		status: null,
		task: 'Rosgosstrakh needed a browser game for its website: explain insurance risks through a story rather than policy text, and give the player an insurance promo code at the end. Designs for every screen were ready in Figma. They had to become a working game for desktop and mobile.',
		solution:
			'I built the game in React from the Figma designs: screen states, a search for items on illustrations, character dialogue, the insurer’s info cards and a final screen with a promo code. Each screen is an object in a config, and phones get their own vertical backgrounds and hotspot coordinates.',
		result: 'The player goes through the apartments one by one, gets the consultant’s explanation and a Rosgosstrakh info card for each risk, and a discount promo code at the end. All of the game logic runs in the browser, with no back end.',
		stack: ['React', 'React Router', 'Vite', 'SCSS', 'Lottie', 'framer-motion'],
		highlights: [
			{ value: '300+', label: 'screen states from Figma designs' },
			{ value: '5', label: 'games, one for each insurance risk' },
		],
		metrics: {
			states: 'screen states from Figma designs',
			games: 'games, one for each insurance risk',
			minutes: 'minutes for a full playthrough',
		} satisfies Record<RgsMetricKey, string>,
		video: RGS_VIDEO_EN,
		story: null,
	},
	// «Топ-3» — позиции рекламы в Директе, не органика (ответ владельца 01.12.2026): в подписи — «the ad»
	'abr-pravo': {
		title: 'ABR Pravo',
		kind: 'Landing page and ads for a law firm',
		summary:
			'A law firm’s website done end to end: design, development, leads sent to email and a messenger, a motion video about the firm and search ads in Yandex Direct.',
		preview: 'ABR Pravo landing page interface (in Russian): logo, a “request sent” message, a pricing card, the booking and video buttons and a messenger button',
		tagline: 'A landing page for a law firm in Omsk, Russia, done end to end: design, development, a promo video and search ads in Yandex Direct.',
		line: 'A landing page, promo video and Yandex Direct ads, end to end: a fast site with requests sent to email and a messenger',
		client: 'law firm in Omsk',
		role: 'Design, development, promo video and Yandex Direct ads, end to end',
		duration: null,
		status: 'Site is live',
		task: 'A law firm in Omsk needed a website that brings in clients: someone with a legal problem should see right away how the firm can help, what it costs and how to book. It also needed ads, so that people would start finding the site.',
		solution:
			'I did it end to end: the design; a landing page in plain HTML, CSS and JavaScript; requests sent to email and a messenger, with an invisible captcha; Yandex Metrica goals; a motion video about the firm made in Remotion, in two formats; and a Yandex Direct campaign by service.',
		result: 'The site is live and opens fast even on mobile data. The Yandex Direct ads show at the top of Yandex results for searches about the firm’s services, and requests arrive by email and in the messenger.',
		stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Remotion', 'HLS', 'Yandex Direct', 'Yandex Metrica', 'SmartCaptcha'],
		highlights: [
			{ value: '100+', label: 'search queries with the ad in Yandex’s top 3' },
			{ value: '95+', label: 'Google PageSpeed score' },
		],
		metrics: {
			queries: 'search queries with the ad in Yandex’s top 3',
			pagespeed: 'Google PageSpeed score',
			promo: 'seconds — a promo video with voice-over',
		} satisfies Record<AbrMetricKey, string>,
		video: ABR_VIDEO_EN,
		story: null,
	},
	// TODO (владелец): год (стоит 2025, как у русского кейса); «a Russian tech company» — по домену и языку сайта xhuman.ru
	xhuman: {
		title: 'xHuman',
		kind: 'Promo website with interactive animation',
		summary:
			'A promo site for a tech company where almost every section comes alive on scroll. I built the front end: complex scroll animations with GSAP and ScrollTrigger, transitions and interactive elements.',
		preview: 'xHuman promo site interface (in Russian): logo, a case card, two notifications, “Marketer” and “Manager” cursors and a request button',
		tagline:
			'A promo site for xHuman, a Russian tech company, with a lot of interactive animation. I built the front end: complex scroll animations, transitions and interactive elements.',
		line: 'Front end for a promo site: GSAP scroll animations, transitions and interactivity in almost every section',
		client: 'xHuman',
		role: 'Front end at the Grids studio — complex scroll animations, transitions and interactive elements',
		duration: null,
		status: 'Site is live',
		task: 'xHuman, an outsourced sales team, needed a promo site that stands out among look-alike agency sites: alive, with motion in every section, yet fast and clear. The site was made by the Grids studio, where I worked as a front-end developer.',
		solution:
			'I built the front end: HTML and SCSS markup, complex scroll animations in GSAP and ScrollTrigger — stacks of notifications, rows of cases, service illustrations, text highlighting — plus transitions, sliders, interactive elements and the mobile version.',
		result: 'The site is live at xhuman.ru: almost every section comes alive on scroll and rewinds just as smoothly, text stays text, and the scenes are rebuilt for phones.',
		stack: ['JavaScript', 'GSAP', 'GSAP ScrollTrigger', 'HTML', 'SCSS'],
		highlights: [
			{ value: '22', label: 'ScrollTrigger scenes' },
			{ value: '7', label: 'animated illustrations' },
		],
		metrics: {
			scenes: 'ScrollTrigger scenes on a single page',
			illustrations: 'animated service illustrations',
			sections: 'sections on a single page',
		} satisfies Record<XhumanMetricKey, string>,
		video: XHUMAN_VIDEO_EN,
		story: null,
	},
}
