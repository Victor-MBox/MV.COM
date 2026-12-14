/**
 * Английское резюме (CV, docs/en-version-plan.md §7, этап 5): PDF `public/victor-matsakov-cv-en.pdf` собирает
 * `npm run cv:en` (scripts/cv/build.ts) из данных cv.en.ts — те же опыт, технологии, языки, контакты и кейсы, что на
 * сайте /en, без второй копии текстов. Здесь — адрес файла и тип содержания. Модуль лёгкий: его читают about.en.ts
 * (кнопка на /en/about, английский чанк) и sitemap.ts (robots.txt); данные с импортом проектов — в cv.en.ts, его
 * импортируют только скрипт сборки и тесты
 */

/**
 * Адрес PDF на сайте: файл лежит в public/ и коммитится. Открыт для обхода вместе с /en (EN_INDEXED, этап 6); закрыть
 * /en от индекса — закроется и он (robots.txt, sitemap.ts robotsDisallow). В sitemap.xml PDF нет: там только страницы
 */
export const CV_EN_PATH = '/victor-matsakov-cv-en.pdf'

/** Контакт в шапке: подпись, видимый текст (печатное резюме — адрес без https://) и ссылка */
export type CvLink = { label: string; text: string; href: string }

/** Показатель проекта: число из `metrics` данных проекта и подпись из английского кейса */
export type CvFact = { value: string; label: string }

/** Проект с английским кейсом: тексты — PROJECT_COPY_EN, ссылка — страница кейса в /en */
export type CvProject = {
	slug: string
	title: string
	kind: string
	line: string
	role: string
	href: string
	/** Адрес кейса для печати — без https:// */
	linkText: string
	facts: CvFact[]
	stack: string[]
}

/** Место работы — EXPERIENCE_EN, период — formatPeriodEn */
export type CvJob = { company: string; role: string; period: string; details: string[] }

/**
 * Всё содержание CV. Только данные (без функций): шаблон scripts/cv/template.ts их выводит, а хеш содержания
 * (scripts/cv/pdf.ts, cvHash) записывается в PDF — тест cv.en.test.ts ловит PDF, не пересобранный после правки данных
 */
export type CvContent = {
	/** Метаданные PDF: <title>, Author, Subject, язык документа */
	meta: { title: string; author: string; subject: string; lang: 'en' }
	name: string
	/** Роль и стек под именем — из подписи «Обо мне»: «Full-stack developer» и «PHP / Laravel / React» */
	role: string
	stack: string
	contacts: CvLink[]
	/** Формат работы под контактами — строка блока «How we can work together» главной /en */
	format: string
	/** 2–3 строки о себе — единственный новый текст CV */
	summary: string
	/** Служебные подписи шаблона: метки страниц, заголовки разделов, «Role» */
	labels: {
		cv: string
		page2: string
		projects: string
		experience: string
		stack: string
		languages: string
		education: string
		role: string
	}
	projects: CvProject[]
	experience: CvJob[]
	stackGroups: { title: string; items: string[] }[]
	/** Языки — те же строки, что на /en/about и главной /en */
	languages: { label: string; value: string }[]
	/** «Written and async» — второй пункт формата работы главной /en, рядом с уровнем английского */
	async: { title: string; text: string }
	education: string
}
