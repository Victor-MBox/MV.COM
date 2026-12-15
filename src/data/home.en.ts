import type { HomeContent, ServiceCard } from './home'
import type { MiniUiVariant } from '../components/miniUi/variants'
import { offerPath } from './offers'
import { CATALOG_COPY_EN, OFFERS_EN } from './offers.en'

/**
 * Карточка услуги главной — название, описание и путь из английского оффера (offers.en.ts): главная и каталог /en/services
 * не расходятся. Иллюстрация — мини-интерфейс того же оффера
 */
function card(key: string, offer: MiniUiVariant): ServiceCard {
	const o = OFFERS_EN.find(x => x.key === offer)
	if (!o) throw new Error(`Нет английского оффера «${offer}» для карточки главной`)
	return { key, visual: offer, title: o.title, line: o.line, to: offerPath(o) }
}

/**
 * Главная английской версии (docs/en-version-plan.md §4): не перевод русской главной, а своя подача для зарубежных
 * работодателей и проектов — кто я, что строю, кейсы, формат работы (проекты и контракты, удалённо, письменно и
 * асинхронно), связь напрямую. Американский английский, коротко, от первого лица; чек-лист content.md §9.
 * Уровень английского — честно (план §4 «Подача»). Цен в рублях нет; набор услуг утверждён владельцем 14.12.2026
 * (план §5: пять карточек и строка для агентств, без мобильных приложений). Тип — HomeContent, как у русской HOME
 */
export const HOME_EN: HomeContent = {
	name: 'Victor Matsakov',
	wordmark: 'Victor Matsakov',
	// TODO (владелец): H1, подпись и описание первого экрана
	hero: {
		eyebrow: { name: 'Victor Matsakov', role: 'full-stack developer' },
		title: 'Web apps and websites, end to end',
		accent: 'end to end',
		lines: ['Web apps', 'and websites,', 'end to end'],
		text: 'I build web apps, dashboards and websites: interface, server side and integrations with the services you already use. You work with me directly, on a project or a contract.',
		note: 'Before work starts, we agree on scope, timeline and budget.',
		cta: 'Get in touch',
		projects: 'See projects',
	},
	// Пункт меню виден, когда у страницы есть английская версия (data/enPages.ts): с 14.12.2026 — Work, About и Contact;
	// Services появится с переводом своих страниц (решение владельца 14.12.2026: ссылки на непереведённые разделы
	// не показываются)
	nav: [
		{ label: 'Services', to: '/services' },
		{ label: 'Work', to: '/portfolio' },
		{ label: 'About', to: '/about' },
		{ label: 'Contact', to: '/contacts' },
	],
	headerCta: 'Get in touch',
	// Только текстовые каналы: без MAX и телефона (план §4, §8)
	social: ['telegram', 'whatsapp', 'email'],
	sections: ['projects', 'services', 'format', 'about'],
	h2: {
		projects: { text: 'Projects and my role in them', muted: 'and my role in them' },
		services: { text: 'What I build', accent: 'build' },
		about: { text: 'Who will work on your project', muted: 'on your project' },
	},
	about: {
		text: 'I’m Victor Matsakov, a full-stack web developer. I design interfaces, build the front end and the server side, connect third-party services and ship projects to production. Besides client work, I build and run NoRandoms, my own service for finding teammates in online games.',
		link: 'More about me',
	},
	footer: {
		title: 'Let’s work together',
		label: 'contact',
	},
	// Пять карточек в порядке каталога /en/services (номера 01–05 совпадают), строка для агентств — та же, что под каталогом
	services: {
		cards: [
			card('web-apps', 'web-service'),
			card('websites', 'corporate'),
			card('interactive', 'interactive'),
			card('integrations', 'integrations'),
			card('support', 'support'),
		],
		agencies: CATALOG_COPY_EN.agencies,
	},
	// TODO (владелец): формат работы и языки (план §4 «Подача»: проекты и контракты, письменно и асинхронно)
	format: {
		label: 'how I work',
		title: { text: 'How we can work together', muted: 'together' },
		items: [
			{
				title: 'Projects and contracts',
				text: 'A fixed-scope project or a longer contract, part-time or full-time. Always remote.',
			},
			{
				title: 'Written and async',
				text: 'Tasks, questions and progress reports go in writing: email, messengers or your task tracker. No daily calls.',
			},
			{
				title: 'Code your team can own',
				text: 'The code lives in your repository, with deployment set up and notes on how it works.',
			},
		],
		languages: [
			{ label: 'Russian', value: 'native' },
			{ label: 'English', value: 'basic — technical documentation and written communication' },
		],
	},
}
