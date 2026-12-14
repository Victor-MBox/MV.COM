import type { Experience, ProcessStep, StackGroup } from './experience'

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

/**
 * Процесс новой разработки английской версии — пара PROCESS и PROCESS_COPY: /en/services и страницы услуг без своих
 * шагов. «Every week» в шаге 03 — то же обязательство, что в русском. Вступление — без «договора» (форма работы с
 * зарубежными не выбрана, план §1): «agree on terms with me directly»
 */
// TODO (владелец): вступление про ответственность — «agree on terms» вместо «заключаете договор»
export const PROCESS_EN: ProcessStep[] = [
	{
		step: '01',
		title: 'Goals and estimate',
		text: 'We discuss your business, your users, the features you need and any constraints. If the estimate requires studying an existing project, we first agree on the scope of that review.',
	},
	{
		step: '02',
		title: 'Structure and interface',
		text: 'We agree on pages and user flows. I design the interface or work from your mockups.',
	},
	{
		step: '03',
		title: 'Build and testing',
		text: 'I build the agreed features and show you a working version every week. Before launch, we test forms, integrations and the main flows.',
	},
	{
		step: '04',
		title: 'Launch and handover',
		text: 'I deploy the project to your domain, hand over access and show you how to use the admin tools.',
	},
]

export const PROCESS_COPY_EN = {
	lead: 'You discuss the project and agree on terms with me directly. I lead the work and I’m responsible to you for the agreed result. If needed, I bring in specialists, assign tasks and review their work. We agree on the team and the cost before work starts.',
	note: 'New tasks outside the agreed scope are estimated separately first.',
}
