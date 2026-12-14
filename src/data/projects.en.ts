import type { ProjectCopy } from './projects'

/**
 * Карточки проектов английской версии (главная): название, тип, описание и подпись живой обложки для диктора.
 * Российским клиентам — строка контекста, у названий — транслитерация и смысл, где он важен (план §4). Обложки — живая
 * вёрстка продуктов, они на русском, как и ролики кейсов; подпись для диктора говорит об этом. Страницы кейсов пока
 * только русские — карточка ведёт на них с пометкой «in Russian». Ключи — slug из PROJECTS (тест data.test.ts)
 */
// TODO (владелец): тексты карточек
export const PROJECT_COPY_EN: Record<string, ProjectCopy> = {
	norandoms: {
		title: 'NoRandoms',
		kind: 'Teammate finder for online games',
		summary:
			'My own product. I designed and built the platform: player profiles, matching by preferences, parties and chat. I keep developing it after launch.',
		preview: 'NoRandoms interface (in Russian): logo, a service benefit, a game card, a player profile and the party and profile buttons',
	},
	'zhk-neschastye': {
		title: 'ZhK Neschastye',
		kind: 'Promo game for an insurance company',
		summary:
			'A game for Rosgosstrakh, one of Russia’s largest insurers. The name means “Misfortune Residences”: players fix trouble in apartments, find items and get a promo code at the end. I built it in React from Figma designs: screens, game logic and the mobile version.',
		preview: 'ZhK Neschastye game interface (in Russian): animated Rosgosstrakh logo, an apartment flag, a gift, a consultant with a hint, a “help fix it” panel and a bonus coin',
	},
	'abr-pravo': {
		title: 'ABR Pravo',
		kind: 'Landing page and ads for a law firm',
		summary:
			'A law firm’s website done end to end: design, development, leads sent to email and a messenger, a motion video about the firm and search ads in Yandex Direct.',
		preview: 'ABR Pravo landing page interface (in Russian): logo, a “request sent” message, a pricing card, the booking and video buttons and a messenger button',
	},
	xhuman: {
		title: 'xHuman',
		kind: 'Promo website with interactive animation',
		summary:
			'A promo site for a tech company where almost every section comes alive on scroll. I built the front end: complex scroll animations with GSAP and ScrollTrigger, transitions and interactive elements.',
		preview: 'xHuman promo site interface (in Russian): logo, a case card, two notifications, “Marketer” and “Manager” cursors and a request button',
	},
}
