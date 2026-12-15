import type { Locale } from './locale'
import type { Ui } from './ui.ru'
import type { HomeContent } from '../data/home'
import type { ProjectCopy } from '../data/projects'
import type { LocaleMeta } from '../data/meta'
import type { DirectContacts } from '../data/contacts'
import type { AboutContent } from '../data/about'
import type { CatalogContent } from '../data/catalog'

/**
 * Всё, что зависит от языка версии: строки интерфейса и тексты данных, у которых есть английская пара. Русский набор —
 * i18n/ru.ts (в основном бандле), английский — i18n/en.ts (отдельный чанк, loadEn). Один тип на оба: TypeScript не
 * даст собрать английский набор с непереведённым полем. Данные без английской пары (обзор продвижения, «кейс изнутри»,
 * блог, документы) компоненты берут из src/data напрямую — эти страницы есть только в русской версии (data/enPages.ts)
 */
export type Bundle = {
	locale: Locale
	ui: Ui
	/** Главная и общие строки шапки и футера */
	home: HomeContent
	/** Тексты карточек проектов по slug (у английской версии — для каждого проекта; тест data.test.ts) */
	projects: Record<string, ProjectCopy>
	meta: LocaleMeta
	/** «Обо мне»: представление, опыт, задачи, технологии, блок для команд (data/about.ts, about.en.ts) */
	about: AboutContent
	/**
	 * Каталог услуг: офферы, группы /services, подуслуги, блок цен, пакеты обслуживания, процесс, вопросы (data/catalog.ts,
	 * catalog.en.ts)
	 */
	catalog: CatalogContent
	/**
	 * Прямые контакты вместо формы заявки — в окне «Обсудить задачу» и в футере (английская версия: формы нет до
	 * документов, план §6). null — форма заявки (русская версия)
	 */
	direct: DirectContacts | null
}
