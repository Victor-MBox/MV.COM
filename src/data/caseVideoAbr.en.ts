import type { AbrVideoText } from './caseVideoAbr'

/**
 * Видео-рассказ «АБР Право» (ABR Pravo) по-английски — пара COPY из caseVideoAbr.ts. Тайминги, счётчики и ролик — из
 * русских данных; в ролике сайт на русском, подпись для диктора об этом говорит. «Топ-3» — позиции рекламы в Директе, не
 * органика (ответ владельца 01.12.2026): в текстах — «ads», «the ad»
 */
// TODO (владелец): заголовки и тексты глав — перевод черновика русской версии, вычитать вместе с ним
export const ABR_VIDEO_EN: AbrVideoText = {
	label:
		'Video: the ABR Pravo landing page, in Russian — the first screen and price switch, the promo video on the site, results, a service window, steps and prices, a thank-you letter, sending a request and the mobile version',
	chapters: {
		intro: {
			label: 'about',
			title: 'ABR Pravo — a turnkey landing page',
			text: [
				'A website for a law firm in Omsk, Russia. I did it end to end: design in several options, the build, request delivery, a promo video and Yandex Direct ads. The goal: someone with a legal problem sees on the first screen what it costs and how to book.',
			],
			stack: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Remotion', 'HLS', 'Yandex Metrica', 'SmartCaptcha'],
		},
		audience: {
			label: 'two audiences',
			title: 'Prices for people and businesses',
			text: [
				'The firm works with both individuals and companies, and their prices differ. A switch changes prices in every block and window at once and remembers the choice, so nobody has to hunt for their row in a price list.',
			],
			markers: ['The price card sits on the first screen, next to the headline', 'One click, and prices change across the whole page'],
		},
		promo: {
			label: 'video',
			title: 'Motion video instead of “about us”',
			text: [
				'I made a promo video under a minute long: the client’s troubles, the firm’s answer, services, steps and thank-you letters. The animation is built in Remotion, with voice-over and music, and scene changes land on the beat. Two versions: horizontal for desktop and vertical for phones.',
			],
			markers: [
				'The video opens in a window, with the booking button above it',
				'The first seconds show the client’s troubles: a claim, a debt, a summons',
				'The answer is the site’s main message: take away worry and uncertainty',
				'Only a thumbnail loads before the click; stream quality adapts to the network',
			],
		},
		trust: {
			label: 'trust',
			title: 'Trust, right below the first screen',
			text: [
				'People choose a lawyer by results, so results come right after the first screen: specific cases and client companies instead of general words. Each fact is backed by a thank-you letter, posted on the site in full.',
			],
			markers: ['Results name the companies and the court', 'The client ticker is pure CSS, with no scripts'],
		},
		services: {
			label: 'services',
			title: 'Each service opens in a window',
			text: [
				'Eight practice areas as cards with a starting price. A click opens a window: what the work includes, prices for individuals and companies, and a booking button that fills in the topic in the form. The page stays short, and the details are at hand.',
			],
			markers: ['Cards respond on hover', 'The scope of work and both prices in one window'],
		},
		structure: {
			label: 'page',
			title: 'A light page, no frameworks',
			text: [
				'Approach, steps, prices, who handles the case — sections follow the order of a client’s questions and appear on scroll. The code is HTML, CSS and plain JavaScript with no build step, the font is self-hosted, and heavy parts load only on demand. So the site is fast even on mobile data.',
			],
			markers: ['The work steps appear one by one', 'The full price list has the same switch, with the choice saved'],
		},
		letters: {
			label: 'letters',
			title: 'Reviews you can verify',
			text: [
				'Instead of anonymous reviews — thank-you letters from companies, with signatures and stamps. The letter window shows quotes, the scan and a link to the original PDF.',
			],
			markers: ['The list shows light previews; the full scan loads on click', 'Quotes are set as text, so search engines read them too'],
		},
		form: {
			label: 'request',
			title: 'Requests go to email and messenger',
			text: [
				'The form is short: name, phone and who is asking. Each request goes to email and a messenger right away, and an invisible captcha stops bots without puzzles for people. Yandex Metrica counts submissions, calls and video plays — the ads run on these goals.',
			],
			markers: [
				'The phone field has an input mask, so it’s hard to make a typo',
				'“Company” is already selected: the site remembers the first-screen choice',
				'While the request is sending, the button shows a loader',
			],
		},
		mobile: {
			label: 'mobile',
			title: 'Book from anywhere on the page',
			text: [
				'The mobile version isn’t a scaled-down copy: the video opens vertically, and after the first screen a call and booking bar appears at the bottom, along with a button for the MAX messenger.',
			],
			markers: [
				'The vertical cut of the video fills the phone screen',
				'Results count up on scroll',
				'The booking bar appears once the first screen is passed',
				'The booking window slides up from the bottom',
			],
		},
		outro: {
			label: 'result',
			title: 'Yandex Direct ads and the result',
			text: [
				'I launched Yandex Direct ads: search only, in the Omsk region, ad groups by service, ads built on facts from the site with no promises of winning, negative keywords and Metrica goals. The ads show at the top of search results and lead to a site that brings in requests.',
			],
		},
	},
}
