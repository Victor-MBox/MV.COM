import type { Experience, StackGroup } from './experience'

/**
 * Опыт и технологии «Обо мне» английской версии — пары EXPERIENCE, STACK_GROUPS и STACK_COPY (experience.ts) того же
 * типа. Те же места, даты и факты, что в русской версии (резюме владельца от 21.10.2026), без новых утверждений:
 * перевод для зарубежного работодателя, а не пересказ. Пункты — в стиле резюме: без «I», настоящее время у текущей
 * работы, прошедшее — у прежних. 1C-Bitrix — латиницей (так продукт называется по-английски)
 */
// TODO (владелец): вычитать формулировки пунктов опыта; латинское написание «Мульти Бокс»
export const EXPERIENCE_EN: Experience[] = [
	{
		title: 'Logicode',
		role: 'Full-stack developer',
		from: '2025-03',
		details: [
			'Build and maintain commercial projects on PHP, Laravel, WordPress, 1C-Bitrix and React.',
			'Help move a live service from WordPress to Laravel, porting its features and data structure.',
			'Build interfaces and third-party integrations, optimize app performance and take part in deployments.',
		],
	},
	{
		title: 'Grids',
		role: 'Full-stack developer',
		from: '2024-07',
		to: '2025-03',
		details: [
			'Built responsive interfaces from finished designs, with animations and interactive elements.',
			'Integrated front-end templates into WordPress, 1C-Bitrix and Tilda and extended admin panels.',
			'Worked with APIs, built Python chatbots and deployed apps to Linux servers.',
		],
	},
	{
		// Название компании транслитерацией — как пишет её сама компания, владелец уточнит
		title: 'Multi Box',
		role: 'Front-end developer',
		from: '2022-09',
		to: '2024-07',
		details: [
			'Built and maintained websites and coded responsive layouts from mockups.',
			'Integrated layouts into WordPress, OpenCart and 1C-Bitrix.',
			'Improved existing code and made pages load faster.',
		],
	},
	{
		// Как и в русской версии: работодатель в резюме не назван — не «freelance» и не выдуманная компания
		title: 'WordPress website development',
		role: 'WordPress developer',
		from: '2019-12',
		to: '2022-09',
		details: [
			'Built websites for small and mid-sized businesses.',
			'Handled technical support and page speed optimization.',
			'Set up pay-per-click ads and did search engine optimization.',
		],
	},
]

const MONTH = new Intl.DateTimeFormat('en-US', { month: 'long', year: 'numeric', timeZone: 'UTC' })

/** «2025-03» → «March 2025» */
export function formatMonthEn(iso: string) {
	const [year, month] = iso.split('-').map(Number)
	return MONTH.format(new Date(Date.UTC(year, month - 1, 1)))
}

/** Период для показа: «March 2025 – present», «July 2024 – March 2025» (диапазон — короткое тире с пробелами) */
export function formatPeriodEn({ from, to }: Pick<Experience, 'from' | 'to'>) {
	return `${formatMonthEn(from)} – ${to ? formatMonthEn(to) : 'present'}`
}

/** Те же группы и технологии, что в русской версии, — только подтверждённые резюме */
export const STACK_GROUPS_EN: StackGroup[] = [
	{ title: 'Back end and data', items: ['PHP', 'Laravel', 'MySQL', 'REST API'] },
	{ title: 'Front end and animation', items: ['JavaScript', 'React', 'HTML', 'CSS / SCSS', 'GSAP'] },
	{ title: 'Content management systems', items: ['WordPress', '1C-Bitrix'] },
	{ title: 'Servers and tools', items: ['Linux', 'nginx', 'Git', 'Docker'] },
]

export const STACK_COPY_EN = {
	lead: 'I choose tools for the task and work with what your project already runs on.',
	also: 'I’ve also worked with Python bots, jQuery, OpenCart and Tilda.',
}
