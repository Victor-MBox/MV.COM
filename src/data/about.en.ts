import type { AboutContent } from './about'
import { CV_EN_PATH } from './cv'
import { AGENCIES_KEY, offerPath } from './offers'
import { HOME_EN } from './home.en'
import { EXPERIENCE_EN, STACK_COPY_EN, STACK_GROUPS_EN, formatPeriodEn } from './experience.en'

/**
 * «Обо мне» английской версии — пара ABOUT (about.ts) того же типа. Подача для зарубежных работодателей и проектов
 * (docs/en-version-plan.md §4): те же факты, что в русской версии, — опыт, задачи, технологии, работа с командами;
 * без возраста, гражданства, города и «с 2018 года» (content.md §5.4). Американский английский, первое лицо, коротко.
 * Уровень языков — тот же, что в блоке «How we can work together» главной (HOME_EN.format), без второй копии строки
 */
// TODO (владелец): вычитать тексты первого экрана, задач и блока для команд
export const ABOUT_EN: AboutContent = {
	intro: {
		label: 'about',
		title: 'Victor Matsakov',
		role: 'Full-stack developer · PHP / Laravel / React',
		text: 'I build websites and web apps: interfaces, back end and integrations. I’ve worked at web studios and on products of my own. I can join an existing project or start a new one from scratch.',
		// Английское CV (этап 5 плана, `npm run cv:en`) — первая кнопка вместо «Get in touch», как резюме на русской /about
		// (решение владельца 14.12.2026); связь — в шапке, блоке для команд и футере
		// TODO (владелец): подпись кнопки
		resume: { label: 'View CV', href: CV_EN_PATH },
		works: { label: 'See projects', to: '/portfolio' },
		photoAlt: 'Victor Matsakov',
	},
	sections: {
		experience: { label: 'experience', title: { text: 'Work experience', muted: 'experience' } },
		areas: { label: 'focus', title: { text: 'What I take on', muted: 'take on' } },
		stack: { label: 'stack', title: { text: 'Technologies' } },
		teams: { label: 'collaboration', title: { text: 'For agencies and teams', muted: 'and teams' } },
	},
	areas: [
		{
			title: 'Websites and content management',
			text: 'I develop WordPress and 1C-Bitrix websites with custom themes, features and tools for updating content.',
		},
		{
			title: 'Web services and integrations',
			text: 'I write Laravel back ends, work with databases and connect third-party services: user accounts, data exchange, chat and notifications.',
		},
		{
			title: 'Interfaces and animation',
			text: 'I turn finished designs into responsive interfaces with React and JavaScript and add animations and interactive elements in GSAP.',
		},
	],
	experience: EXPERIENCE_EN,
	period: formatPeriodEn,
	stack: { ...STACK_COPY_EN, groups: STACK_GROUPS_EN },
	// TODO (владелец): формат занятости — как на английской главной (проекты и контракты, part-time или full-time, удалённо)
	teams: {
		text: 'I join teams to work on interfaces, back ends and integrations, from finished designs and inside existing codebases. I’ve worked with designers, developers and project managers. Open to projects and contracts, part-time or full-time, remote.',
		cta: 'Discuss working together',
		topic: 'For agencies and teams',
		github: 'GitHub',
		// Страницы для агентств в английской версии ещё нет — ссылку страница прячет (useLocalePath().has)
		agencies: { label: 'Terms for agencies', to: offerPath({ key: AGENCIES_KEY }) },
	},
	languages: HOME_EN.format!.languages,
}
