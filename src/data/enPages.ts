/**
 * Английская версия (docs/en-version-plan.md): какие страницы уже есть под /en и открыта ли она поиску. Один список на
 * всё — маршруты (App.tsx: /en + путь не из списка — 404), пререндер (PRERENDER_PATHS в sitemap.ts), переключатель
 * RU / EN и ссылки (i18n/locale.ts: hasPage, localePath, alternatePath) и hreflang (app/head.ts). Пути — русские, без
 * префикса: '/' — это /en. Страница переведена → добавить путь сюда; тесты sitemap.test.ts и prerender.test.ts
 * проверят маршрут, готовый HTML и 404 у остальных
 */
export const EN_PAGES: string[] = [
	'/',
	// Каталог и шесть услуг (14.12.2026, docs/en-version-plan.md §5): у каждой услуги свой путь — непереведённые
	// (/services/landing, ecommerce, mobile-apps) и раздел продвижения /services/promotion… остаются 404. Новая услуга —
	// добавить сюда и в offers.en.ts (тест i18n сверяет список с OFFERS_EN)
	'/services',
	'/services/web-service',
	'/services/corporate',
	'/services/interactive',
	'/services/integrations',
	'/services/support',
	'/services/agencies',
	'/about',
	'/contacts',
	// Портфолио и кейсы (14.12.2026): у каждого кейса свой путь — /en/portfolio/<неизвестный> и «кейс изнутри»
	// (/portfolio/:slug/inside, план §4: позже) остаются 404. Новый кейс — добавить сюда и в projects.en.ts (тест i18n)
	'/portfolio',
	'/portfolio/norandoms',
	'/portfolio/zhk-neschastye',
	'/portfolio/abr-pravo',
	'/portfolio/xhuman',
]

/**
 * Английская версия открыта для индекса — этап 6 плана, 14.12.2026. Флаг управляет всем сразу: meta robots noindex у
 * /en-страниц (app/head.ts), английские адреса и пары xhtml:link в sitemap.xml и правило английского CV в robots.txt
 * (data/sitemap.ts). false — /en снова закрыт: noindex, в sitemap только русские адреса, CV закрыт в robots.txt
 */
export const EN_INDEXED = true

/**
 * Ссылки hreflang ru / en / x-default (→ en) у страниц с парой — в head (app/head.ts: headTags, documentHtml,
 * useDocumentMeta) и в sitemap.xml. Включаются и выключаются вместе с индексом английской версии: hreflang на закрытые
 * noindex-страницы — противоречивый сигнал поисковикам
 */
export const HREFLANG_ENABLED = EN_INDEXED
