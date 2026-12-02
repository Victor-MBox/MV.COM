import path from 'node:path'
import { defineConfig, runnerImport } from 'vite'
import type { Plugin } from 'vite'
import react from '@vitejs/plugin-react-swc'

/**
 * robots.txt и sitemap.xml в корне сборки. Содержимое — src/data/sitemap.ts (адреса из данных сайта), домен —
 * VITE_SITE_URL из .env.production. Модуль загружается через module runner Vite: данные проектов импортируют картинки
 * и видео, которые обычный import в Node не прочтёт
 */
function seoFiles(): Plugin {
	let root = process.cwd()
	let siteUrl: string | undefined
	return {
		name: 'mvcom:seo-files',
		apply: 'build',
		configResolved(config) {
			root = config.root
			siteUrl = config.env.VITE_SITE_URL
		},
		async generateBundle() {
			type SeoModule = { seoFiles: (siteUrl: string | undefined) => Record<string, string> }
			const { module } = await runnerImport<SeoModule>(path.join(root, 'src/data/sitemap.ts'), { root, logLevel: 'error' })
			const files = module.seoFiles(siteUrl)
			if (!files['sitemap.xml']) this.warn('VITE_SITE_URL не задан или не публичный — sitemap.xml не выпущен')
			for (const [fileName, source] of Object.entries(files)) this.emitFile({ type: 'asset', fileName, source })
		},
	}
}

export default defineConfig({
	plugins: [react(), seoFiles()],
	server: {
		// Обработчик формы (`npm run server`, server/contact.js на 127.0.0.1:3721) — тот же путь /api/contact,
		// что и на боевом сервере за nginx. Обработчик не запущен → Vite ответит 500, форма покажет ошибку отправки.
		// changeOrigin: false — заголовок Host остаётся адресом dev-сервера (как `proxy_set_header Host $host` у nginx):
		// обработчик сверяет с ним Origin запроса (server/lib.js isAllowedOrigin), иначе заявки с dev получали бы 403
		proxy: { '/api': { target: 'http://127.0.0.1:3721', changeOrigin: false } },
	},
})
