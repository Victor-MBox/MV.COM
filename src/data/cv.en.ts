import type { CvContent, CvFact, CvLink, CvProject } from './cv'
import { CONTACT_LINKS } from './contacts'
import { DIRECT_EN } from './contacts.en'
import { ABOUT_EN } from './about.en'
import { HOME_EN } from './home.en'
import { EXPERIENCE_EN, STACK_GROUPS_EN, formatPeriodEn } from './experience.en'
import { PROJECTS, isPublic } from './projects'
import type { MetricKey } from './projects'
import { PROJECT_COPY_EN } from './projects.en'
import { pathIn } from '../i18n/locale'
import { formatStat } from '../components/stat/formatStat'

/**
 * Содержание английского CV (docs/en-version-plan.md §7, этап 5; тип — cv.ts). Решения владельца 14.12.2026: без фото;
 * контакты — почта, Telegram, LinkedIn, GitHub и сайт /en (WhatsApp показывает номер телефона — его в CV нет); проекты —
 * четыре с английскими кейсами; на /en/about резюме — первая кнопка вместо «Get in touch».
 *
 * Тексты не копируются, а берутся из данных сайта: опыт — EXPERIENCE_EN (периоды — formatPeriodEn), технологии —
 * STACK_GROUPS_EN, языки и формат работы — блок «How we can work together» главной /en (те же строки на /en/about),
 * контакты — DIRECT_EN, проекты — PROJECT_COPY_EN (вид, строка карточки, роль, стек) и числа из `metrics` проектов.
 * Новое — только summary и подписи разделов. Стиль CV: американский английский, без «I»; пункты опыта — с глагола
 * (настоящее время у текущей работы, прошедшее — у прежних, как в EXPERIENCE_EN). Чего в CV нет: возраста, гражданства,
 * города проживания, телефона, «с 2018 года», процентов, Senior / Lead (тест cv.en.test.ts)
 */

/** Показатели проекта в CV — ключи `metrics` (числа хранятся только там); скрытые показатели (`hidden`) не выводятся */
const CASES: { slug: string; facts: MetricKey[] }[] = [
	{ slug: 'norandoms', facts: ['pages', 'visitors', 'signups'] },
	{ slug: 'zhk-neschastye', facts: ['states', 'games'] },
	{ slug: 'abr-pravo', facts: ['queries', 'pagespeed'] },
	{ slug: 'xhuman', facts: ['scenes', 'illustrations'] },
]

/** Имена собственные в начале подписи показателя — с заглавной и после числа */
const PROPER = new Set(['Google', 'Yandex', 'Figma'])

/**
 * Подпись показателя после числа — со строчной: «Visitors a day» → «300–800 visitors a day». Имена собственные и слова
 * с заглавной внутри (Google, ScrollTrigger) остаются как есть
 */
export function factLabel(label: string) {
	const first = label.split(' ')[0]
	if (PROPER.has(first) || !/^[A-Z][a-z-]*$/.test(first)) return label
	return label[0].toLowerCase() + label.slice(1)
}

/** Адрес для печати: без протокола и www — «github.com/Victor-MBox» */
export const bareUrl = (href: string) => href.replace(/^https?:\/\/(www\.)?/, '')

function fact(slug: string, key: MetricKey): CvFact {
	const project = PROJECTS.find(p => p.slug === slug)
	const metric = project?.metrics.find(m => m.key === key)
	if (!metric || !isPublic(metric)) throw new Error(`CV: нет публичного показателя «${key}» у проекта ${slug}`)
	const label = PROJECT_COPY_EN[slug]?.metrics[key]
	if (!label) throw new Error(`CV: нет английской подписи показателя «${key}» у проекта ${slug}`)
	return { value: `${metric.prefix ?? ''}${formatStat(metric.value, 'en')}${metric.suffix ?? ''}`, label: factLabel(label) }
}

function project(siteUrl: string, { slug, facts }: (typeof CASES)[number]): CvProject {
	const copy = PROJECT_COPY_EN[slug]
	if (!copy) throw new Error(`CV: нет английского кейса ${slug}`)
	const href = `${siteUrl}${pathIn(`/portfolio/${slug}`, 'en')}`
	return {
		slug,
		title: copy.title,
		kind: copy.kind,
		line: copy.line,
		role: copy.role,
		href,
		linkText: bareUrl(href),
		facts: facts.map(key => fact(slug, key)),
		stack: copy.stack,
	}
}

function channel(key: 'email' | 'telegram' | 'linkedin') {
	const c = DIRECT_EN.channels.find(x => x.key === key)
	if (!c) throw new Error(`CV: нет канала «${key}» в DIRECT_EN`)
	return c
}

/** Контакты шапки: почта и Telegram — как в окне «Get in touch», LinkedIn, GitHub и сайт — адресом (резюме печатают) */
function contacts(siteUrl: string): CvLink[] {
	const email = channel('email')
	const telegram = channel('telegram')
	const linkedin = channel('linkedin')
	const site = `${siteUrl}${pathIn('/', 'en')}`
	return [
		{ label: email.label, text: email.value, href: email.href },
		{ label: telegram.label, text: telegram.value, href: telegram.href },
		{ label: linkedin.label, text: bareUrl(linkedin.href), href: linkedin.href },
		{ label: ABOUT_EN.teams.github, text: bareUrl(CONTACT_LINKS.github), href: CONTACT_LINKS.github },
		{ label: 'Website', text: bareUrl(site), href: site },
	]
}

/**
 * CV для публичного адреса сайта (VITE_SITE_URL из .env.production; ссылки на кейсы и сайт — абсолютные). Ошибка, если
 * чего-то из данных сайта нет: лучше не собрать PDF, чем собрать с пропуском
 */
export function cvEn(siteUrl: string): CvContent {
	const [role, stack] = ABOUT_EN.intro.role.split(' · ')
	const format = HOME_EN.format
	if (!format || format.items.length < 2) throw new Error('CV: нет блока формата работы главной /en')
	return {
		meta: { title: `${ABOUT_EN.intro.title} — CV`, author: ABOUT_EN.intro.title, subject: ABOUT_EN.intro.role, lang: 'en' },
		name: ABOUT_EN.intro.title,
		role,
		stack,
		contacts: contacts(siteUrl),
		// «Projects and contracts» — формат работы, как на главной /en
		format: format.items[0].text,
		// TODO (владелец): summary — перевод вступления русского резюме, без новых фактов
		summary:
			'Full-stack developer building websites and web apps, from user interfaces to server-side logic and integrations. Works with Laravel, React, WordPress and 1C-Bitrix. Experienced in team development at web studios and in building and launching a product solo.',
		labels: {
			cv: 'CV',
			page2: 'Experience and technologies',
			projects: 'Selected projects',
			experience: ABOUT_EN.sections.experience.title.text,
			stack: ABOUT_EN.sections.stack.title.text,
			languages: 'Languages and communication',
			education: 'Education',
			role: 'Role',
		},
		projects: CASES.map(c => project(siteUrl, c)),
		experience: EXPERIENCE_EN.map(e => ({ company: e.title, role: e.role, period: formatPeriodEn(e), details: e.details })),
		stackGroups: STACK_GROUPS_EN.map(g => ({ title: g.title, items: g.items })),
		languages: format.languages,
		// «Written and async» — письменная работа рядом с уровнем английского (план §4 «Подача»)
		async: format.items[1],
		// TODO (владелец): образование — латиницей, как в русском резюме: «Омская банковская школа ЦБ РФ · Банковское дело · 2014»
		education: 'Omsk Banking School of the Bank of Russia · Banking · 2014',
	}
}
