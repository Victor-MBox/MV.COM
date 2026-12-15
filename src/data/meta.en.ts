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

/**
 * Мета страниц услуг английской версии — пара OFFER_META по ключу оффера (offers.en.ts). В description нет цен: цены
 * /en — черновой пересчёт по курсу (pricing.en.ts), в сниппете их не закрепляем. Тест сверяет ключи с OFFERS_EN
 */
// TODO (владелец): title и description услуг
const OFFER_META_EN: Record<string, PageMeta> = {
	'web-service': {
		title: 'Client portals and web apps for business — Victor Matsakov',
		description:
			'Client portals, admin panels and web apps for your clients and staff. We define the first version’s features, roles and integrations for your project.',
	},
	corporate: {
		title: 'Company websites and landing pages — Victor Matsakov',
		description:
			'Company websites and landing pages: service pages, contact forms, content management and launch. You work directly with the developer.',
	},
	interactive: {
		title: 'Quizzes, promo games and interactive projects — Victor Matsakov',
		description:
			'Quizzes, tests and promo games for websites and campaigns. Script, development and integrations tailored to your goal.',
	},
	integrations: {
		title: 'API integrations and automation — Victor Matsakov',
		description:
			'Data exchange between your website, CRM and third-party services: inquiries, orders, stock levels and notifications, with less manual work.',
	},
	support: {
		title: 'Website maintenance and ongoing development — Victor Matsakov',
		description:
			'Bug fixes, new features, backups and uptime monitoring for live websites. One-off tasks or monthly support plans.',
	},
	agencies: {
		title: 'White-label development for agencies — Victor Matsakov',
		description:
			'Front end, animation and back end for agencies and studios: from your designs or in an existing project, white-label, in your repository.',
	},
}

/** Мета английской версии — пара RU_META (meta.ts) того же типа */
// TODO (владелец): title и description главной
export const META_EN: LocaleMeta = {
	home: {
		title: 'Victor Matsakov — full-stack web developer',
		description:
			'Full-stack web developer: web apps, dashboards, websites, interactive projects and integrations. Remote work on projects and contracts.',
	},
	// TODO (владелец): title и description каталога услуг
	services: {
		title: 'Services: web apps, websites and integrations — Victor Matsakov',
		description:
			'Web apps and dashboards, websites and landing pages, interactive projects, API integrations and ongoing support. Remote work, directly with the developer.',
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
	offer: key => OFFER_META_EN[key],
}
