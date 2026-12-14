import { describe, expect, it } from 'vitest'
import { EN_PAGES } from '../data/enPages'
import { HOME } from '../data/home'
import { HOME_EN } from '../data/home.en'
import { PROJECT_COPY, PROJECTS, getProject, withCopy } from '../data/projects'
import { PROJECT_COPY_EN } from '../data/projects.en'
import { DIRECT_EN } from '../data/contacts.en'
import { ABOUT_EN } from '../data/about.en'
import { META_EN } from '../data/meta.en'
import { OFFER_META, RU_META, projectMeta } from '../data/meta'
import { OFFERS, offerPath } from '../data/offers'
import { OFFERS_EN, CATALOG_GROUPS_EN, CATALOG_COPY_EN } from '../data/offers.en'
import { SERVICES_EN } from '../data/services.en'
import { CATALOG_EN } from '../data/catalog.en'
import { CATALOG_RU } from '../data/catalog'
import { SUPPORT_PACKAGES } from '../data/pricing'
import { UI_RU } from '../i18n/ui.ru'
import { UI_EN } from '../i18n/ui.en'
import { alternatePath, basePath, hasPage, localeOf, localePath, pathIn } from '../i18n/locale'
import { prefersNonRussian } from '../components/languageBanner/bannerStore'
import { NBSP, formatStat, groupSeparator, parseStat } from '../components/stat/formatStat'

/** Ключи словаря вглубь: 'header.skip', 'caseVideo.units.s' — функции и строки считаются листьями */
function keys(obj: object, prefix = ''): string[] {
	return Object.entries(obj).flatMap(([k, v]) =>
		v && typeof v === 'object' && !Array.isArray(v) ? keys(v, `${prefix}${k}.`) : [`${prefix}${k}`]
	)
}

describe('i18n: адреса версий', () => {
	it('язык — только из адреса: /en и /en/… — английский, остальное — русский', () => {
		expect(localeOf('/en')).toBe('en')
		expect(localeOf('/en/')).toBe('en')
		expect(localeOf('/en/about')).toBe('en')
		expect(localeOf('/en?x=1')).toBe('en')
		expect(localeOf('/')).toBe('ru')
		expect(localeOf('/enterprise')).toBe('ru')
		expect(localeOf('/services/en')).toBe('ru')
	})

	it('basePath и pathIn — взаимно обратны, хвост ?query и #hash сохраняется', () => {
		expect(basePath('/en')).toBe('/')
		expect(basePath('/en/')).toBe('/')
		expect(basePath('/en/about#faq')).toBe('/about#faq')
		expect(basePath('/about')).toBe('/about')
		expect(pathIn('/', 'en')).toBe('/en')
		expect(pathIn('/about#faq', 'en')).toBe('/en/about#faq')
		expect(pathIn('/about', 'ru')).toBe('/about')
		for (const p of ['/', '/about', '/portfolio/norandoms']) expect(basePath(pathIn(p, 'en'))).toBe(p)
	})

	it('ссылки из английской версии: переведённая страница — /en, непереведённая — русская', () => {
		expect(hasPage('/', 'en')).toBe(true)
		expect(hasPage('/about', 'ru')).toBe(true)
		for (const p of ['/services', '/portfolio', '/about', '/contacts']) {
			expect(localePath(p, 'en')).toBe(EN_PAGES.includes(p) ? pathIn(p, 'en') : p)
		}
		expect(localePath('/', 'en')).toBe('/en')
		expect(localePath('/about', 'ru')).toBe('/about')
	})

	it('переключатель: пара страницы, без пары — английская главная; с английской — всегда русская', () => {
		expect(alternatePath('/')).toBe('/en')
		expect(alternatePath('/en')).toBe('/')
		expect(alternatePath('/en/')).toBe('/')
		expect(alternatePath('/services/landing')).toBe('/en')
		expect(alternatePath('/portfolio/norandoms/inside?x=1')).toBe('/en')
		expect(alternatePath('/en/portfolio/norandoms')).toBe('/portfolio/norandoms')
	})

	it('404: переключатель ведёт на главную другой версии — русская 404 на /en, английская — на /', () => {
		expect(alternatePath('/nope')).toBe('/en')
		expect(alternatePath('/en/nope')).toBe('/')
		expect(alternatePath('/en/services/landing')).toBe('/')
		expect(alternatePath('/en/services/promotion/seo')).toBe('/')
		expect(alternatePath('/en/portfolio/norandoms/inside')).toBe('/')
	})

	it('услуги, «Обо мне», контакты, портфолио и кейсы переведены (14.12.2026): переключатель ведёт на пару в обе стороны', () => {
		const cases = PROJECTS.map(p => `/portfolio/${p.slug}`)
		const offers = OFFERS_EN.map(offerPath)
		expect(EN_PAGES).toEqual(['/', '/services', ...offers, '/about', '/contacts', '/portfolio', ...cases])
		for (const p of ['/services', ...offers, '/about', '/contacts', '/portfolio', ...cases]) {
			expect(alternatePath(p)).toBe(`/en${p}`)
			expect(alternatePath(`/en${p}`)).toBe(p)
			expect(alternatePath(`/en${p}/`)).toBe(p)
			expect(localePath(p, 'en')).toBe(`/en${p}`)
		}
		// Сравнения путей без префикса (футер на /contacts, подсветка меню) — через basePath
		expect(basePath('/en/contacts')).toBe('/contacts')
		// Кейс без перевода и «кейс изнутри» (план §4: позже) — без пары: переключатель ведёт на английскую главную
		expect(hasPage('/portfolio/nope', 'en')).toBe(false)
		expect(hasPage('/portfolio/norandoms/inside', 'en')).toBe(false)
		expect(alternatePath('/portfolio/norandoms/inside')).toBe('/en')
		expect(localePath('/portfolio/norandoms/inside', 'en')).toBe('/portfolio/norandoms/inside')
		// Услуги без перевода (решение владельца 14.12.2026): лендинг — внутри «Websites & landing pages», магазин,
		// мобильные приложения и продвижение — не в /en. Ссылки на них из английских страниц скрываются (paths.has)
		for (const p of ['/services/landing', '/services/ecommerce', '/services/mobile-apps', '/services/promotion', '/services/promotion/seo']) {
			expect(hasPage(p, 'en'), p).toBe(false)
			expect(alternatePath(p), p).toBe('/en')
		}
		// Якорь пакетов поддержки переносится в английскую версию вместе с путём
		expect(localePath('/services/support#packages', 'en')).toBe('/en/services/support#packages')
	})
})

describe('i18n: словари и данные', () => {
	it('у английского словаря те же ключи, что у русского', () => {
		expect(keys(UI_EN).sort()).toEqual(keys(UI_RU).sort())
	})

	it('числа — по языку версии: «17 000» с неразрывным пробелом и «17,000»; без языка — русский вид', () => {
		expect(formatStat(17000)).toBe(`17${NBSP}000`)
		expect(formatStat(17000, 'ru')).toBe(`17${NBSP}000`)
		expect(formatStat(17000, 'en')).toBe('17,000')
		expect(formatStat([300, 800], 'en')).toBe('300–800')
		expect(groupSeparator()).toBe(NBSP)
		expect(groupSeparator('en')).toBe(',')
	})

	it('множественное число — по правилам языка', () => {
		expect([1, 2, 5, 21, 12].map(UI_RU.services.count)).toEqual(['1 услуга', '2 услуги', '5 услуг', '21 услуга', '12 услуг'])
		expect([1, 2, 21].map(UI_EN.services.count)).toEqual(['1 service', '2 services', '21 services'])
	})

	it('английские тексты кейсов — у каждого проекта', () => {
		expect(Object.keys(PROJECT_COPY_EN).sort()).toEqual(PROJECTS.map(p => p.slug).sort())
		for (const copy of Object.values(PROJECT_COPY_EN)) {
			expect(copy.title).not.toMatch(/[А-Яа-яЁё]/)
			expect(copy.summary).not.toMatch(/[А-Яа-яЁё]/)
		}
	})

	it('английская главная: H1 по строкам = текст H1, акцент не рвётся, без рублей и без кириллицы', () => {
		const hero = HOME_EN.hero
		expect(hero.lines.join(' ')).toBe(hero.title)
		expect(hero.title.split(hero.accent).length).toBe(2)
		expect(hero.lines.some(l => l.includes(hero.accent))).toBe(true)
		const text = JSON.stringify(HOME_EN)
		expect(text).not.toMatch(/[А-Яа-яЁё]/)
		expect(text).not.toMatch(/₽|руб/)
		// Типографика: апостроф ’, не машинописный '
		expect(text).not.toMatch(/\w'\w/)
		expect(JSON.stringify([UI_EN, PROJECT_COPY_EN, DIRECT_EN, ABOUT_EN, META_EN])).not.toMatch(/\w'\w/)
		// Своя структура: без процесса, цен и FAQ русской главной — с блоком «How I work»
		expect(HOME_EN.sections).toEqual(['projects', 'services', 'format', 'about'])
		expect(HOME.sections).toEqual(['projects', 'services', 'process', 'pricing', 'about', 'faq'])
		expect(HOME_EN.format?.languages.map(l => l.value).join(' ')).toMatch(/basic/)
	})

	it('мета английских страниц: у каждой страницы версии своя, без кириллицы и рублей; ключи — как у русской', () => {
		expect(Object.keys(META_EN).sort()).toEqual(Object.keys(RU_META).sort())
		const { project, offer, ...pages } = META_EN
		// Мета кейсов — по английским текстам проектов (как projectMeta русской версии)
		const cases = PROJECTS.map(p => project(withCopy(p, PROJECT_COPY_EN[p.slug])))
		// Мета услуг — по ключу оффера; без чисел в description: цены /en — черновой пересчёт, в сниппете не закрепляем
		const offers = OFFERS_EN.map(o => offer(o.key))
		for (const m of offers) {
			expect(m.title).toMatch(/ — Victor Matsakov$/)
			expect(m.title.length).toBeLessThanOrEqual(70)
			expect(m.description.length).toBeLessThanOrEqual(170)
			expect(m.description).not.toMatch(/\d|\$/)
		}
		expect(pages.services.title.length).toBeLessThanOrEqual(70)
		expect(pages.services.description.length).toBeLessThanOrEqual(170)
		expect(pages.services.description).not.toMatch(/\d|\$/)
		const all = [...Object.values(pages), ...cases, ...offers]
		const text = JSON.stringify(all)
		expect(text).not.toMatch(/[А-Яа-яЁё]|₽/)
		expect(text).not.toMatch(/\w'\w/)
		const titles = all.map(m => m.title)
		expect(new Set(titles).size).toBe(titles.length)
		for (const m of cases) {
			expect(m.title).toMatch(/ — Victor Matsakov$/)
			expect(m.title.length).toBeLessThanOrEqual(70)
			expect(m.description.length).toBeLessThanOrEqual(170)
			// Строка карточки без чисел — и мета без них
			expect(m.description).not.toMatch(/\d/)
		}
		// Русская мета кейса — прежняя функция; услуг — прежние объекты OFFER_META
		expect(RU_META.project).toBe(projectMeta)
		for (const o of OFFERS) expect(RU_META.offer(o.key)).toBe(OFFER_META[o.key])
	})

	it('прямые контакты английской версии: почта, Telegram, WhatsApp, LinkedIn — без телефона и MAX', () => {
		expect(DIRECT_EN.channels.map(c => c.key)).toEqual(['email', 'telegram', 'whatsapp', 'linkedin'])
		expect(DIRECT_EN.channels.find(c => c.key === 'whatsapp')!.href).toMatch(/^https:\/\/wa\.me\/\d+$/)
		expect(JSON.stringify(DIRECT_EN)).not.toMatch(/max\.ru|tel:/i)
		expect(HOME_EN.social).not.toContain('max')
	})
})

describe('i18n: кейсы английской версии (projects.en.ts, caseVideo*.en.ts)', () => {
	const CYR = /[А-Яа-яЁё]/
	/** Версии стека и названия игр числами не считаются — как в caseVideo.test.ts */
	const withoutVersions = (s: string) => s.replace(/(Laravel|React|PHP|Node|Counter-Strike)\s?\d+/g, '$1')
	const en = (slug: string) => withCopy(getProject(slug)!, PROJECT_COPY_EN[slug])

	it('у каждого проекта полный перевод: без кириллицы, рублей и машинописных апострофов', () => {
		for (const p of PROJECTS) {
			const copy = PROJECT_COPY_EN[p.slug]
			const text = JSON.stringify(copy)
			expect(text, p.slug).not.toMatch(CYR)
			expect(text, p.slug).not.toMatch(/₽|руб/)
			expect(text, p.slug).not.toMatch(/\w'\w/)
			// Срок и статус — там же, где у русского кейса
			expect(copy.duration === null, p.slug).toBe(p.duration === undefined)
			expect(copy.status === null, p.slug).toBe(p.status === undefined)
			expect(!!copy.video, p.slug).toBe(!!p.video)
		}
	})

	it('числа — те же: факты карточки по порядку, текстовые факты переведены; подписи показателей — по каждому ключу', () => {
		for (const p of PROJECTS) {
			const copy = PROJECT_COPY_EN[p.slug]
			expect(copy.highlights.length, p.slug).toBe(p.highlights?.length ?? 0)
			copy.highlights.forEach((h, i) => {
				const ru = parseStat(p.highlights![i].value)
				const tr = parseStat(h.value)
				if (typeof ru.value === 'number') expect(tr, `${p.slug}: ${h.value}`).toEqual(ru)
				else expect(h.value, p.slug).not.toBe(ru.value)
			})
			expect(Object.keys(copy.metrics).sort(), p.slug).toEqual(p.metrics.map(m => m.key).sort())
			const ready = en(p.slug)
			// Значения, ссылки, обложки и скрытые показатели — прежние
			expect(ready.metrics.map(m => [m.key, m.value, m.prefix, m.suffix, m.hidden])).toEqual(
				p.metrics.map(m => [m.key, m.value, m.prefix, m.suffix, m.hidden])
			)
			expect(ready.highlights?.map(h => h.hidden)).toEqual(p.highlights?.map(h => h.hidden))
			expect([ready.link, ready.cover, ready.year, ready.slug]).toEqual([p.link, p.cover, p.year, p.slug])
		}
	})

	it('стек — те же технологии по порядку; переведены только названия сервисов на кириллице', () => {
		for (const p of PROJECTS) {
			const stack = PROJECT_COPY_EN[p.slug].stack
			expect(stack.length, p.slug).toBe(p.stack.length)
			stack.forEach((s, i) => (CYR.test(p.stack[i]) ? expect(s).not.toBe(p.stack[i]) : expect(s).toBe(p.stack[i])))
		}
		expect(PROJECT_COPY_EN['abr-pravo'].stack).toEqual(expect.arrayContaining(['Yandex Direct', 'Yandex Metrica']))
	})

	it('видео-рассказ: те же главы, маркеры и чипы по числу, тайминги и счётчики — из русских данных', () => {
		for (const p of PROJECTS.filter(x => x.video)) {
			const ru = p.video!
			const tr = en(p.slug).video!
			expect(tr.sources).toBe(ru.sources)
			expect(tr.label, p.slug).toMatch(/in Russian/)
			expect(tr.chapters.map(c => c.key)).toEqual(ru.chapters.map(c => c.key))
			tr.chapters.forEach((c, i) => {
				const r = ru.chapters[i]
				expect([c.start, c.end, c.keyframe, c.final, c.counters]).toEqual([r.start, r.end, r.keyframe, r.final, r.counters])
				expect(c.markers?.map(m => m.beat)).toEqual(r.markers?.map(m => m.beat))
				expect(c.stack?.beat).toBe(r.stack?.beat)
				expect(c.stack?.items.length).toBe(r.stack?.items.length)
				expect(c.countersNote === undefined).toBe(r.countersNote === undefined)
			})
			// Перевод не дублирует главы и не тянет лишних ключей
			expect(Object.keys(PROJECT_COPY_EN[p.slug].video!.chapters)).toEqual(ru.chapters.map(c => c.key))
		}
	})

	it('главы: метка, заголовок до шести слов, абзацы до 300 знаков, маркеры до 80; числа — только в финале и счётчиках', () => {
		for (const p of PROJECTS.filter(x => x.video)) {
			const { chapters } = en(p.slug).video!
			const labels = chapters.map(c => c.label)
			expect(new Set(labels).size, p.slug).toBe(labels.length)
			for (const c of chapters) {
				const where = `${p.slug}/${c.key}`
				expect(c.label, where).toBe(c.label.toLowerCase())
				expect(c.title.split(/\s+/).filter(w => w !== '—').length, where).toBeLessThanOrEqual(6)
				expect(c.text.join('').length, where).toBeLessThanOrEqual(300)
				for (const m of c.markers ?? []) expect(m.text.length, `${where}: ${m.text}`).toBeLessThanOrEqual(80)
				if (!c.final) {
					const all = [c.title, ...c.text, ...(c.markers ?? []).map(m => m.text)].join(' ')
					expect(withoutVersions(all), where).not.toMatch(/\d/)
				}
			}
		}
	})

	it('без усилений: NoRandoms — приложение «getting ready for release» один раз; «ЖК Несчастье» — без сервера и спорного «в одиночку»', () => {
		const text = (slug: string) =>
			en(slug)
				.video!.chapters.map(c => [c.title, ...c.text, ...(c.markers ?? []).map(m => m.text)].join(' '))
				.join(' ')
		expect(text('norandoms').match(/getting ready for release/g)?.length).toBe(1)
		expect(en('norandoms').video!.chapters.filter(c => /mobile app/i.test(JSON.stringify(c))).map(c => c.key)).toEqual(['notify'])
		expect(text('zhk-neschastye')).not.toMatch(/server|drag|cop(y|ie)|bonus game|single-handed|on my own|alone/i)
		// Другие игры — только в абзацах, не в маркерах
		en('zhk-neschastye')
			.video!.chapters.flatMap(c => c.markers ?? [])
			.forEach(m => expect(m.text).not.toMatch(/flood|fire|theft|extinguisher/i))
		// «Топ-3» АБР Право — реклама, не органика
		expect(PROJECT_COPY_EN['abr-pravo'].metrics.queries).toMatch(/\bad\b/)
		expect(PROJECT_COPY_EN['abr-pravo'].highlights[0].label).toMatch(/\bad\b/)
	})

	it('русская версия — те же объекты: withCopy с русскими текстами возвращает проект как есть', () => {
		for (const p of PROJECTS) expect(withCopy(p, PROJECT_COPY[p.slug])).toBe(p)
		// Английский проект собирается один раз: эффекты CaseVideo зависят от video
		expect(en('norandoms')).toBe(en('norandoms'))
		expect(en('norandoms').video).toBe(en('norandoms').video)
	})
})

describe('i18n: услуги английской версии (offers.en.ts, pricing.en.ts, services.en.ts)', () => {
	const CYR = /[А-Яа-яЁё]/
	const ru = (key: string) => OFFERS.find(o => o.key === key)!
	/** Объект без служебных полей: ключи, категории кейсов (внутренние, не выводятся), related и services — ключи */
	const omit = (o: object, keys: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)))
	const shown = (o: (typeof OFFERS_EN)[number]) => omit(o, ['categories', 'related', 'key', 'services'])

	it('набор и порядок — решение владельца 14.12.2026: шесть услуг, номер «service 0N» — по месту в списке', () => {
		expect(OFFERS_EN.map(o => o.key)).toEqual(['web-service', 'corporate', 'interactive', 'integrations', 'support', 'agencies'])
		expect(OFFERS_EN.map(o => o.title)).toEqual([
			'Web apps & dashboards',
			'Websites & landing pages',
			'Interactive & promo projects',
			'Integrations & APIs',
			'Ongoing development & support',
			'White-label for agencies',
		])
		// Пути — те же, что у русских офферов; вложенного раздела продвижения нет
		for (const o of OFFERS_EN) {
			expect(o.parent).toBeUndefined()
			expect(ru(o.key).parent).toBeUndefined()
		}
		// Группы каталога — все услуги, кроме агентств (у них строка под сеткой), по одному разу; групп больше одной —
		// оглавление CatalogIndex в шапке /en/services
		const grouped = CATALOG_GROUPS_EN.flatMap(g => g.offers.map(o => o.key))
		expect(grouped).toEqual(OFFERS_EN.filter(o => o.key !== 'agencies').map(o => o.key))
		expect(CATALOG_GROUPS_EN.length).toBeGreaterThan(1)
		expect(CATALOG_EN.offers).toBe(OFFERS_EN)
		expect(CATALOG_EN.copy).toBe(CATALOG_COPY_EN)
		expect(CATALOG_EN.faq).toEqual([])
	})

	it('тексты: без кириллицы, рублей, машинописных апострофов и российской специфики', () => {
		const catalog = omit(CATALOG_EN, ['offers', 'groups'])
		const text = JSON.stringify([OFFERS_EN.map(shown), catalog, SERVICES_EN, CATALOG_GROUPS_EN.map(g => [g.label, g.title])])
		expect(text).not.toMatch(CYR)
		expect(text).not.toMatch(/₽|руб|\bRUB\b/)
		expect(text).not.toMatch(/\w'\w/)
		expect(text).not.toMatch(/1C|1С|Bitrix|amoCRM|Tilda|Yandex|152-FZ|sole proprietor/i)
		// Стоп-слова content.md §9 — без пояснения не используются
		expect(text).not.toMatch(/innovative|seamless|cutting-edge|turnkey/i)
		for (const o of OFFERS_EN) {
			expect(o.faq, o.key).toEqual([])
			// Категории кейсов — внутренние ключи, те же, что у русского оффера (корпоративный — с лендингом)
			const cats = o.key === 'corporate' ? [...ru('corporate').categories, ...ru('landing').categories] : ru(o.key).categories
			expect(new Set(o.categories), o.key).toEqual(new Set(cats))
		}
	})

	it('цены — доллары «from $…», «$… / hour»; первая цена = priceFrom; стоимость пакетов — помесячно', () => {
		const price = /^(from )?\$\d{1,3}(,\d{3})*( \/ hour)?$/
		for (const o of OFFERS_EN) {
			expect(o.priceFrom, o.key).toMatch(price)
			for (const p of o.prices ?? []) expect(p.price, o.key).toMatch(price)
			if (o.prices?.length) expect(o.prices[0].price, o.key).toBe(o.priceFrom)
			for (const f of o.formats ?? []) if (f.price) expect(f.price, o.key).toMatch(price)
			// Цен на карточке и в шапке — столько же, сколько у русского оффера (у сайтов — сайт и лендинг)
			const n = o.key === 'corporate' ? 2 : (ru(o.key).prices?.length ?? 0)
			expect(o.prices?.length ?? 0, o.key).toBe(n)
		}
		expect(CATALOG_EN.packages.map(p => p.key)).toEqual(SUPPORT_PACKAGES.map(p => p.key))
		for (const p of CATALOG_EN.packages) expect(p.price).toMatch(/^\$\d+$/)
		for (const m of CATALOG_EN.pricing.models) expect(m.price).not.toMatch(CYR)
	})

	it('структура — как у русского оффера: те же разделы и столько же пунктов; исключения — с причиной', () => {
		/** Убрано как российская специфика или ссылка на непереведённую услугу (отчёт этапа 4, третья партия) */
		const shorter: Record<string, string[]> = {
			// App Store / Google Play в «не подходит» — мобильные приложения не в /en
			'web-service': ['notFor'],
			// «Кому», состав и «не подходит» (интернет-магазин) — объединение сайта и лендинга
			corporate: ['audience', 'notFor', 'outcomes'],
			// 1С-Битрикс в составе; у интеграций 1С, Битрикс24 и amoCRM заменены нейтральными пунктами — длина та же
			support: ['outcomes'],
		}
		const fields = ['audience', 'notFor', 'outcomes', 'priceFactors', 'notIncluded'] as const
		for (const o of OFFERS_EN) {
			const r = ru(o.key)
			for (const f of fields) {
				if (shorter[o.key]?.includes(f)) continue
				expect(o[f].length, `${o.key}.${f}`).toBe(r[f].length)
			}
			expect(o.process?.length ?? 0, o.key).toBe(r.process?.length ?? 0)
			expect(o.formats?.length ?? 0, o.key).toBe(r.formats?.length ?? 0)
			expect(!!o.tech, o.key).toBe(!!r.tech)
			expect(!!o.ctaLead, o.key).toBe(!!r.ctaLead)
			expect(o.extras?.map(e => [e.id, e.after]), o.key).toEqual(r.extras?.map(e => [e.id, e.after]))
			// Подуслуги — из английского словаря
			for (const k of o.services) expect(SERVICES_EN[k], `${o.key}: ${k}`).toBeDefined()
		}
		expect(Object.keys(SERVICES_EN).sort()).toEqual([...new Set(OFFERS_EN.flatMap(o => o.services))].sort())
		expect(Object.keys(CATALOG_RU.subservices).length).toBeGreaterThan(Object.keys(SERVICES_EN).length)
	})

	it('главная /en: карточки услуг и строка агентств — из тех же данных, каждая карточка ведёт на страницу услуги', () => {
		const byKey = Object.fromEntries(OFFERS_EN.map(o => [o.key, o]))
		const target: Record<string, string> = {
			'web-apps': 'web-service',
			websites: 'corporate',
			interactive: 'interactive',
			integrations: 'integrations',
			support: 'support',
		}
		const services = HOME_EN.services!
		expect(services.cards.map(c => c.key)).toEqual(Object.keys(target))
		for (const c of services.cards) {
			const o = byKey[target[c.key]]
			expect([c.title, c.line, c.to]).toEqual([o.title, o.line, offerPath(o)])
			expect(EN_PAGES).toContain(c.to)
		}
		expect(services.agencies).toBe(CATALOG_COPY_EN.agencies)
		// Русская главная — сетка офферов (OfferGrid), карточек ServiceCards у неё нет
		expect(HOME.services).toBeNull()
	})
})

describe('плашка английской версии', () => {
	it('предлагается, если основной язык браузера не русский', () => {
		expect(prefersNonRussian(['en-US', 'ru'])).toBe(true)
		expect(prefersNonRussian(['de'])).toBe(true)
		expect(prefersNonRussian(['ru-RU', 'en'])).toBe(false)
		expect(prefersNonRussian(['ru'])).toBe(false)
		expect(prefersNonRussian([])).toBe(false)
	})
})
