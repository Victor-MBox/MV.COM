import type { LocaleMeta, PageMeta } from './meta'

/**
 * Мета страницы кейса английской версии — как projectMeta русской: название и тип проекта в title, строка карточки
 * без чисел в description. Тексты — из PROJECT_COPY_EN (projects.en.ts)
 */
function projectMetaEn(p: { title: string; kind: string; line: string }): PageMeta {
	const kind = p.kind.charAt(0).toLowerCase() + p.kind.slice(1)
	return {
		title: `${p.title}: ${kind} — Victor Matsakov`,
		description: `${p.line}. Case study: the problem, my work and the stack.`,
	}
}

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
	// TODO (владелец): title и description портфолио; мета кейсов собирается из типа и строки карточки (projects.en.ts)
	portfolio: {
		title: 'Projects and case studies — Victor Matsakov',
		description:
			'Case studies by Victor Matsakov, full-stack developer: a web service of my own, a promo game, a landing page with ads and a promo site with scroll animation.',
	},
	notFound: {
		title: 'Page not found — Victor Matsakov',
		description: 'There is no page at this address: the link may be outdated, or there is a typo in it.',
		noindex: true,
	},
	project: projectMetaEn,
}
