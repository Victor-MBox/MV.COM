import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'

import './assets/style/style.scss'
import App from './app/App.tsx'
import { localeOf } from './i18n/locale'
import { loadEn } from './i18n/loadEn'

const container = document.getElementById('root')!
const app = (
	<StrictMode>
		<BrowserRouter>
			<App />
		</BrowserRouter>
	</StrictMode>
)

/**
 * Пререндер (src/entry-server.tsx) кладёт в #root готовый HTML страницы и адрес, для которого он собран. Совпал с адресом
 * в браузере — гидратация: React подхватывает готовую разметку. Иначе — обычный рендер, который заменит содержимое
 * #root: dev-сервер (пустой #root), страница 404 (одна на любые адреса) или старый конфиг сервера, который на все
 * адреса отдаёт index.html главной
 */
const trimSlash = (path: string) => path.replace(/\/+$/, '') || '/'
const prerendered = container.dataset.prerendered

const start = () => {
	if (prerendered !== undefined && trimSlash(prerendered) === trimSlash(window.location.pathname)) hydrateRoot(container, app)
	else createRoot(container).render(app)
}

// Английская версия — отдельный чанк (i18n/loadEn.ts): сначала он, потом рендер, чтобы гидратация не ждала данных.
// Не загрузился — рендер всё равно стартует, App попробует ещё раз
if (localeOf(window.location.pathname) === 'en') loadEn().then(start, start)
else start()
