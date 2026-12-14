import type { LocaleMeta } from './meta'

/** Мета английской версии — пара RU_META (meta.ts) того же типа */
// TODO (владелец): title и description главной
export const META_EN: LocaleMeta = {
	siteName: 'Victor Matsakov',
	home: {
		title: 'Victor Matsakov — full-stack web developer',
		description:
			'Full-stack web developer: web apps, dashboards, websites, interactive projects and integrations. Remote work on projects and contracts.',
	},
	notFound: {
		title: 'Page not found — Victor Matsakov',
		description: 'There is no page at this address: the link may be outdated, or there is a typo in it.',
		noindex: true,
	},
}
