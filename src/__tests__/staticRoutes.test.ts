import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { NOT_FOUND_FILES, notFoundFile, staticRoute } from '../app/staticRoutes'
import { PRERENDER_PATHS } from '../data/sitemap'
import { fileForPath } from '../entry-server'

const read = (file: string) => readFileSync(new URL(`../../${file}`, import.meta.url), 'utf8')

/** dist/ как после сборки: страницы пререндера и обе 404 */
const DIST = new Set([...PRERENDER_PATHS.map(fileForPath), NOT_FOUND_FILES.ru, NOT_FOUND_FILES.en])
const inDist = (file: string) => DIST.has(file)

describe('статика: какой файл отдаётся по адресу (vite preview = nginx)', () => {
	it('страница пререндера — её index.html со статусом 200, со слэшем на конце и без', () => {
		expect(staticRoute('/about', inDist)).toEqual({ file: 'about/index.html', status: 200 })
		expect(staticRoute('/about/', inDist)).toEqual({ file: 'about/index.html', status: 200 })
		expect(staticRoute('/en', inDist)).toEqual({ file: 'en/index.html', status: 200 })
		expect(staticRoute('/en/', inDist)).toEqual({ file: 'en/index.html', status: 200 })
		expect(staticRoute('/en/about', inDist)).toEqual({ file: 'en/about/index.html', status: 200 })
		expect(staticRoute('/en/contacts', inDist)).toEqual({ file: 'en/contacts/index.html', status: 200 })
		expect(staticRoute('/en/portfolio', inDist)).toEqual({ file: 'en/portfolio/index.html', status: 200 })
		expect(staticRoute('/en/portfolio/norandoms', inDist)).toEqual({ file: 'en/portfolio/norandoms/index.html', status: 200 })
		expect(staticRoute('/en/services', inDist)).toEqual({ file: 'en/services/index.html', status: 200 })
		expect(staticRoute('/en/services/support', inDist)).toEqual({ file: 'en/services/support/index.html', status: 200 })
		expect(staticRoute('/services/promotion/seo', inDist)).toEqual({ file: 'services/promotion/seo/index.html', status: 200 })
	})

	it('неизвестный адрес — 404 своей версии: /en/… — английская страница, остальное — русская', () => {
		expect(staticRoute('/nope', inDist)).toEqual({ file: '404.html', status: 404 })
		expect(staticRoute('/services/nope', inDist)).toEqual({ file: '404.html', status: 404 })
		expect(staticRoute('/en/nope', inDist)).toEqual({ file: 'en/404.html', status: 404 })
		// Непереведённая страница английской версии — тоже английская 404 (у русской есть готовый HTML)
		expect(staticRoute('/en/services/landing', inDist)).toEqual({ file: 'en/404.html', status: 404 })
		expect(staticRoute('/en/services/promotion', inDist)).toEqual({ file: 'en/404.html', status: 404 })
		expect(staticRoute('/en/services/promotion/seo', inDist)).toEqual({ file: 'en/404.html', status: 404 })
		// Кейс без английской пары и «кейс изнутри» (план §4: позже) — английская 404
		expect(staticRoute('/en/portfolio/nope', inDist)).toEqual({ file: 'en/404.html', status: 404 })
		expect(staticRoute('/en/portfolio/norandoms/inside', inDist)).toEqual({ file: 'en/404.html', status: 404 })
		// Похоже на /en, но это русский адрес
		expect(staticRoute('/enterprise', inDist)).toEqual({ file: '404.html', status: 404 })
		// Старая сборка без en/404.html — русская 404, а не падение
		expect(staticRoute('/en/nope', f => f === '404.html')).toEqual({ file: '404.html', status: 404 })
	})

	it('корень, /api/ и файлы с расширением — не страницы: отдаются как есть', () => {
		expect(staticRoute('/', inDist)).toBeNull()
		expect(staticRoute('/api/contact/health', inDist)).toBeNull()
		expect(staticRoute('/assets/index-abc.js', inDist)).toBeNull()
		expect(staticRoute('/robots.txt', inDist)).toBeNull()
		expect(staticRoute('/en/404.html', inDist)).toBeNull()
		// Скрытый файл без расширения — не файл с расширением (как path.extname): идёт как адрес страницы
		expect(staticRoute('/.env', inDist)).toEqual({ file: '404.html', status: 404 })
	})

	it('файл 404 по версии адреса', () => {
		expect(notFoundFile('/en')).toBe('en/404.html')
		expect(notFoundFile('/en/x/y')).toBe('en/404.html')
		expect(notFoundFile('/x')).toBe('404.html')
	})
})

describe('nginx: те же правила (deploy/nginx/matsakov-victor.com.conf)', () => {
	const conf = read('deploy/nginx/matsakov-victor.com.conf')
	/** Тело location по его заголовку, без вложенных блоков */
	const block = (head: string) => {
		const start = conf.indexOf(`location ${head} {`)
		expect(start, head).toBeGreaterThanOrEqual(0)
		return conf.slice(start, conf.indexOf('}', start) + 1)
	}

	it('/en и /en/… — готовый HTML или английская 404 со статусом 404', () => {
		const en = block('~ ^/en(/|$)')
		expect(en).toContain('try_files $uri/index.html =404;')
		// Без «=»: статус остаётся 404, тело — en/404.html
		expect(en).toMatch(/error_page 404 \/en\/404\.html;/)
		expect(block('= /en/404.html')).toContain('internal;')
		expect(`/${NOT_FOUND_FILES.en}`).toBe('/en/404.html')
	})

	it('остальные адреса — общая 404; en не попадает в общий список разделов', () => {
		expect(conf).toMatch(/^ {4}error_page 404 \/404\.html;/m)
		expect(block('= /404.html')).toContain('internal;')
		const sections = conf.match(/location ~ \^\/\(([^)]+)\)\(\/\|\$\)/)
		expect(sections).not.toBeNull()
		const names = sections![1].split('|')
		expect(names).not.toContain('en')
		// Каждый раздел верхнего уровня из пререндера (кроме en) — в списке nginx
		const top = new Set(PRERENDER_PATHS.filter(p => p !== '/').map(p => p.split('/')[1]))
		top.delete('en')
		for (const name of top) expect(names, name).toContain(name)
	})
})
