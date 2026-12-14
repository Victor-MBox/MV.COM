// Пререндер (code.md §12, SEO): третий шаг `npm run build` после клиентской сборки (dist/) и SSR-сборки (dist-ssr/).
// Берёт dist/index.html как шаблон, рендерит каждый адрес src/data/sitemap.ts PRERENDER_PATHS функцией prerenderAll
// из src/entry-server.tsx и пишет dist/<адрес>/index.html (главная — поверх dist/index.html) и страницы 404 версий —
// dist/404.html и dist/en/404.html. nginx отдаёт эти файлы: deploy/nginx/matsakov-victor.com.conf (try_files
// $uri/index.html; error_page 404 /404.html, у /en — /en/404.html)
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { pathToFileURL } from 'node:url'

const root = path.resolve(import.meta.dirname, '..')
const dist = path.join(root, 'dist')
const entry = path.join(root, 'dist-ssr', 'entry-server.js')

const template = await readFile(path.join(dist, 'index.html'), 'utf8')
const { prerenderAll } = await import(pathToFileURL(entry).href)
const files = await prerenderAll(template)

for (const { file, html } of files) {
	const target = path.join(dist, file)
	await mkdir(path.dirname(target), { recursive: true })
	await writeFile(target, html)
}

const notFound = files.filter(f => /(^|\/)404\.html$/.test(f.file)).map(f => f.file)
console.log(`prerender: ${files.length} файлов в dist/ (${files.length - notFound.length} страниц и ${notFound.join(', ')})`)
