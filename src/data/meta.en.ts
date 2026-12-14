import type { LocaleMeta } from './meta'

/** Мета английской версии — пара RU_META (meta.ts) того же типа */
// TODO (владелец): title и description главной
export const META_EN: LocaleMeta = {
	home: {
		title: 'Victor Matsakov — full-stack web developer',
		description:
			'Full-stack web developer: web apps, dashboards, websites, interactive projects and integrations. Remote work on projects and contracts.',
	},
	// TODO (владелец): title и description «Обо мне» и контактов
	about: {
		title: 'Victor Matsakov — PHP, Laravel and React developer',
		description:
			'Victor Matsakov, full-stack developer: work at web studios, WordPress and 1C-Bitrix websites, Laravel back ends and React interfaces. Open to projects and contracts, remote.',
	},
	contacts: {
		title: 'Contact — Victor Matsakov',
		description:
			'Email, Telegram, WhatsApp or LinkedIn: tell me about your web app, website or integration. You work directly with the developer, in writing.',
	},
	notFound: {
		title: 'Page not found — Victor Matsakov',
		description: 'There is no page at this address: the link may be outdated, or there is a typo in it.',
		noindex: true,
	},
}
