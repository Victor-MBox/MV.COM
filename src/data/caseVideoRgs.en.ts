import type { RgsVideoText } from './caseVideoRgs'

/**
 * Видео-рассказ «ЖК Несчастье» (ZhK Neschastye) по-английски — пара COPY из caseVideoRgs.ts. Тайминги, счётчики и ролик —
 * из русских данных. Ограничения те же, что у русских текстов (материалы §1.3): без сервера, перетаскивания, бонусной
 * игры и копирования промокода; другие игры — только «in other games» / «the full version» в абзацах, не в маркерах.
 * Подписи кнопок игры в кавычках — перевод: в ролике игра на русском, подпись для диктора об этом говорит
 */
// TODO (владелец): заголовки и тексты глав — перевод черновиков русской версии (материалы §4.2), вычитать вместе с ними.
// Открытые вопросы — те же (code.md §12, материалы §5): роль, заголовок финала. Фраза «практически в одиночку» из главы 01
// в перевод не вошла, пока вопрос о втором разработчике открыт
export const RGS_VIDEO_EN: RgsVideoText = {
	label:
		'Video: the ZhK Neschastye game, in Russian — the start screen, the building with a flag, the story, the search, the consultant, the info card, the prize and the mobile version',
	chapters: {
		intro: {
			label: 'about',
			title: 'ZhK Neschastye — a game for Rosgosstrakh',
			text: [
				'A browser game about insurance risks for the Rosgosstrakh website. The player helps the residents of a building where something has gone wrong on every floor and learns along the way how insurance covers such cases. I built the screens and game logic in React from Figma designs.',
			],
			stack: ['React', 'React Router', 'Vite', 'SCSS', 'Lottie', 'framer-motion'],
		},
		house: {
			label: 'building',
			title: 'Every apartment is its own game',
			text: [
				'From the start screen, the player scrolls down to the building. A flag marks the apartment where trouble happened: the full version has an apartment for each risk — flood, fire, theft, natural disaster, power surge. The demo keeps the last one.',
			],
			markers: [
				'“Play” smoothly scrolls the page down to the building',
				'The flag reacts on hover, so it’s clear where to click',
				'One click, and the apartment fades in over the building',
			],
		},
		story: {
			label: 'story',
			title: 'A scene made of screen states',
			text: [
				'The game is a chain of screens: background, the hero’s pose, a line of dialogue, a hint in the panel, a button and step dots. The project has hundreds of these states, all built from the designs. Each screen is an object in a config, so a step is added with data, not code.',
			],
			markers: [
				'The bottom panel hints at what to do and shows the step of the scene',
				'“Next” changes the background, pose and line — the next state',
				'The button label comes from the config too: “Next,” “Help”',
			],
		},
		hotspots: {
			label: 'search',
			title: 'Find it and click',
			text: [
				'The interaction is a search on the illustration: here, switch off the sparking appliances; in other games, find the fire extinguisher or the fault. Every action earns a bonus, and the panel right away hints at the next goal.',
			],
			markers: [
				'A hotspot is an invisible button over the image, sized in percent of the scene',
				'The bonus coin appears after a delay set in the screen’s config',
				'On the right, the games scale highlights the current risk',
				'A screen without a button changes on its own, on a timer from the config',
			],
		},
		consultant: {
			label: 'consultant',
			title: 'Explanation inside the story',
			text: [
				'After the task, a Rosgosstrakh consultant appears and explains in dialogue how insurance covers this exact case. The insurer’s text doesn’t go into footnotes — it’s part of the scene.',
			],
			markers: ['The hero’s and the consultant’s lines are styled differently', 'The key condition is highlighted right in the line'],
		},
		card: {
			label: 'info card',
			title: 'An info card for each risk',
			text: [
				'Each game ends with a card from Rosgosstrakh: what gets paid, when the risk is worth adding to a policy, key details and exclusions. On a phone, the card scrolls and the prize button stays in view.',
			],
			markers: [
				'Columns, lists and accent badges — as in the design',
				'The condition, “Important” and “Exclusion” — in separate blocks',
				'“Get the grand prize” leads to the final screen',
			],
		},
		prize: {
			label: 'prize',
			title: 'A promo code at the end',
			text: [
				'Once all the games are done, the final scene opens: the building under a protective dome, a gift and a card with a discount promo code. The final is made of several screens that change on their own.',
			],
			markers: [
				'The dome over the building — a screen change on a timer, no click',
				'The gift opens over several frames',
				'The prize card: a discount on apartment insurance and a promo code',
			],
		},
		mobile: {
			label: 'mobile',
			title: 'A separate layout for phones',
			text: [
				'Every screen is built for both desktop and phone: separate vertical backgrounds, positions of characters and dialogue, hotspot coordinates. The layout adapts across several breakpoints, from a wide monitor to a narrow phone.',
			],
			markers: [
				'Vertical backgrounds are separate images, not cropped desktop ones',
				'On a phone, “Next” is a round button with an arrow',
				'Hotspots have their own coordinates on phones',
			],
		},
		outro: {
			label: 'result',
			// TODO (владелец): заголовок финала — тот же вопрос, что у русского (была ли игра опубликована)
			title: 'A game for Rosgosstrakh’s website, 2025',
			text: ['The video was recorded on the demo version: of the five games, it keeps only the final one and skips the rest.'],
		},
	},
}
