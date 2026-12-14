import type { Headline } from '../components/sectionHead/SectionHead'
import { AGENCIES_KEY, offerPath } from './offers'
import { EXPERIENCE, STACK_COPY, STACK_GROUPS, formatPeriod } from './experience'
import type { Experience, StackGroup } from './experience'
import type { WorkFormat } from './home'

/**
 * Страница «Обо мне» (ТЗ владельца от 21.10.2026 «реальный опыт» и правка того же дня; источник фактов — резюме
 * владельца от 21.10.2026). Порядок: представление → опыт работы → задачи → технологии → для агентств и команд → общий
 * футер. Опыт и технологии — data/experience.ts. Проектов на «Обо мне» нет — для них портфолио. Данные читает только
 * «Обо мне».
 * В резюме нет подтверждения стажа «с 2018 года» (хронология начинается с декабря 2019), процентов ускорения,
 * Senior-должностей и счётчика проектов — их на странице нет
 */

/**
 * Первый экран: H1 — имя, подпись — роль и основной стек. NoRandoms отдельно не выделяется. Кнопки — резюме
 * и портфолио (правка владельца от 22.10.2026: «Обсудить задачу» с первого экрана снята, обращение — в блоке
 * «Для агентств и команд» и в футере)
 */
export const ABOUT_INTRO = {
	label: 'обо мне',
	title: 'Виктор Мацаков',
	role: 'Full-stack разработчик · PHP / Laravel / React',
	text: 'Разрабатываю сайты и веб-сервисы: интерфейсы, серверную часть и интеграции. Есть опыт работы в веб-студиях и над собственными продуктами. Подключаюсь к существующим проектам и разрабатываю новые.',
	/**
	 * Публичная версия резюме от владельца (22.10.2026) в public/, открывается в новой вкладке. Тест проверяет, что
	 * файл существует
	 */
	resume: { label: 'Открыть резюме', href: '/victor-matsakov-resume.pdf' },
	works: { label: 'Посмотреть работы', to: '/portfolio' },
	photoAlt: 'Виктор Мацаков',
}

/** Метки и H2 секций в порядке страницы: в каждом H2 одно приглушённое выделение или ничего, акцента на странице нет */
export const ABOUT_SECTIONS: Record<'experience' | 'areas' | 'stack' | 'teams', { label: string; title: Headline }> = {
	experience: { label: 'опыт', title: { text: 'Опыт работы', muted: 'работы' } },
	areas: { label: 'задачи', title: { text: 'Какие задачи беру на себя', muted: 'беру на себя' } },
	stack: { label: 'технологии', title: { text: 'Технологии' } },
	teams: { label: 'сотрудничество', title: { text: 'Для агентств и команд', muted: 'и команд' } },
}

/** «Какие задачи беру на себя» — три направления, без цен, кнопок и каталога услуг */
export const ABOUT_AREAS = [
	{
		title: 'Сайты и управление контентом',
		text: 'Разрабатываю сайты на WordPress и 1С-Битрикс: собственные шаблоны, функции и инструменты для обновления материалов.',
	},
	{
		title: 'Сервисы и интеграции',
		text: 'Разрабатываю серверную часть на Laravel, работаю с базами данных и подключаю внешние сервисы. Реализую личные кабинеты, обмен данными, чаты и уведомления.',
	},
	{
		title: 'Интерфейсы и анимации',
		text: 'Создаю адаптивные интерфейсы по готовому дизайну. Использую React и JavaScript, разрабатываю анимации и интерактивные элементы на GSAP.',
	},
]

/**
 * Завершающий блок: форматы подключения, GitHub, условия для агентств. Без обещаний немедленной доступности, часов
 * в неделю и эксклюзивной занятости
 */
export const ABOUT_TEAMS = {
	text: 'Подключаюсь к разработке интерфейсов, серверной части и интеграций. Работаю по готовому дизайну и с существующим кодом. Есть опыт взаимодействия с дизайнерами, разработчиками и менеджерами проектов. Возможны проектная работа и частичная занятость.',
	cta: 'Обсудить сотрудничество',
	/** Тема заявки из окна обращения (ContactPayload.topic) — в поля формы не подставляется */
	topic: 'Для агентств и команд',
	github: 'GitHub',
	agencies: { label: 'Условия для агентств', to: offerPath({ key: AGENCIES_KEY }) },
}

/**
 * Всё содержание «Обо мне» одной версии сайта (i18n/bundle.ts): русская — ABOUT ниже, из тех же констант, что и раньше
 * (тесты читают их напрямую), английская — ABOUT_EN (about.en.ts) того же типа. Ссылки (`to`) — русские пути, страница
 * переводит их в свою версию (useLocalePath); ссылку на страницу без перевода она прячет
 */
export type AboutContent = {
	intro: {
		label: string
		title: string
		role: string
		text: string
		/**
		 * Резюме на языке версии — первая кнопка, PDF в новой вкладке (русское — файл владельца, английское — CV из
		 * данных сайта, `npm run cv:en`, data/cv.ts). Без резюме первая кнопка открывает окно связи с подписью `contact`
		 */
		resume?: { label: string; href: string }
		contact?: string
		works: { label: string; to: string }
		photoAlt: string
	}
	sections: typeof ABOUT_SECTIONS
	areas: { title: string; text: string }[]
	experience: Experience[]
	/** Период работы для строки под названием: «Март 2025 — настоящее время» */
	period: (e: Pick<Experience, 'from' | 'to'>) => string
	stack: { lead: string; also: string; groups: StackGroup[] }
	teams: typeof ABOUT_TEAMS
	/** Языки и уровень — только английская версия (план §4 «Подача»: уровень английского честно, на «Обо мне») */
	languages?: WorkFormat['languages']
}

export const ABOUT: AboutContent = {
	intro: ABOUT_INTRO,
	sections: ABOUT_SECTIONS,
	areas: ABOUT_AREAS,
	experience: EXPERIENCE,
	period: formatPeriod,
	stack: { ...STACK_COPY, groups: STACK_GROUPS },
	teams: ABOUT_TEAMS,
}
