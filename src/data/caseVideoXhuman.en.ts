import type { XhumanVideoText } from './caseVideoXhuman'

/**
 * Видео-рассказ xHuman по-английски — пара COPY из caseVideoXhuman.ts. Тайминги, счётчики и ролик — из русских данных;
 * в ролике сайт на русском, подпись для диктора об этом говорит. Сайт делала студия Grids, моя часть — frontend: дизайн
 * владельцу не приписываем. Подписи курсоров в кавычках — перевод
 */
// TODO (владелец): заголовки и тексты глав — перевод черновика русской версии, вычитать вместе с ним
export const XHUMAN_VIDEO_EN: XhumanVideoText = {
	label:
		'Video: the xHuman promo site, in Russian — the first screen, a stack of notifications, the headline with cursors, cases, logos and reviews, animated services, the team, a stack of advantages and the mobile version',
	chapters: {
		intro: {
			label: 'about',
			title: 'xHuman — a site that moves',
			text: [
				'A promo site for xHuman, a tech company that works as an outsourced sales team. It was made at the Grids studio, where I handled the front end: complex scroll animations, transitions and interactive elements. Almost every section comes alive as visitors scroll.',
			],
			stack: ['JavaScript', 'GSAP', 'GSAP ScrollTrigger', 'HTML', 'SCSS'],
		},
		problems: {
			label: 'problems',
			title: 'Notifications that fly in on scroll',
			text: [
				'Client pain points appear as pop-up notifications: they fly in as a stack, rotate and land on top of each other. The motion is tied to scrolling through ScrollTrigger with scrub, so scrolling back up rewinds the animation just as smoothly.',
			],
			markers: [
				'The notification stack builds up as the section crosses the screen',
				'Each card has its own tilt and offset, so the stack looks alive',
			],
		},
		cursors: {
			label: 'cursors',
			title: 'Cursors around the headline',
			text: [
				'The large headline is surrounded by cursors labeled “Marketer” and “Manager,” with avatars — like a shared document where a whole team is working on your product.',
			],
			markers: ['The company’s main message, set large across the full width', 'Labeled cursors with avatars move around the text'],
		},
		cases: {
			label: 'cases',
			title: 'Cases with big numbers',
			text: [
				'Case categories assemble on scroll, and colored cards with results slide in row by row. The result figure is the point of each card, so it’s set in the largest type.',
			],
			markers: ['Category chips with case counts appear one by one', 'Each row of cards slides in with its own ScrollTrigger scene'],
		},
		reviews: {
			label: 'reviews',
			title: 'Logos and a review slider',
			text: [
				'Three rows of client logos run toward each other, and below them is a Swiper review slider: the center card is larger, and the neighbors go off the edge of the screen.',
			],
			markers: ['The logo rows loop endlessly, with no jump at the seam', 'Arrows flip through the reviews'],
		},
		products: {
			label: 'services',
			title: 'Each service has its own animation',
			text: [
				'Service cards step down the page, and each has its own illustration that comes alive on scroll: job titles line up by experience, script pages scatter, chat messages, steps and a chart appear.',
			],
			markers: [
				'Cards alternate: text on the left, illustration on the right, then the reverse',
				'Each illustration starts with its own ScrollTrigger scene',
			],
		},
		team: {
			label: 'team',
			title: 'Text that lights up',
			text: [
				'The message to the client lights up word by word as you scroll, and below it are a video call window with the founder and the leadership and rows of team cards.',
			],
			markers: ['Words brighten as the page scrolls', 'Two rows of team cards run toward each other'],
		},
		advantages: {
			label: 'advantages',
			title: 'Cards that stack up',
			text: [
				'Seven advantages as cards with position: sticky. Each next card slides over the previous one with its own offset, and by the end of the section they form a stack. No scripts, so scrolling stays smooth even on weak devices.',
			],
			markers: ['Each card stops slightly below the previous one', 'Labeled cursors follow the stack along the edges'],
		},
		mobile: {
			label: 'mobile',
			title: 'Animation on phones too',
			text: [
				'On phones, the scenes are rebuilt for a narrow screen: sections go in one column, notifications still fly in as a stack, and case categories wrap onto new lines.',
			],
			markers: [
				'Problem cards go one under another',
				'The notification stack stays on a narrow screen too',
				'Categories and cases in a single column',
			],
		},
		outro: {
			label: 'result',
			title: 'A promo site for xHuman',
			text: [
				'The site is live at xhuman.ru. The animations are built with GSAP and ScrollTrigger on top of regular markup: text stays text, and the page stays readable for search engines.',
			],
		},
	},
}
