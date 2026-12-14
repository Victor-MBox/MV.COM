import { spawn } from 'node:child_process'
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'

/**
 * Системный Chrome без интерфейса и Chrome DevTools Protocol через WebSocket из Node 22 — без puppeteer и других
 * зависимостей. Путь — CHROME_PATH, по умолчанию Chrome в /Applications (macOS). Профиль — временная папка, после
 * работы удаляется
 */
export const CHROME_PATH = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

const TIMEOUT = 30_000

type Message = {
	id?: number
	method?: string
	params?: Record<string, unknown>
	result?: Record<string, unknown>
	error?: { message: string }
	sessionId?: string
}

export type Page = {
	/** Команда CDP во вкладке */
	send: <T = Record<string, unknown>>(method: string, params?: Record<string, unknown>) => Promise<T>
	/** Ждать событие вкладки */
	once: (method: string) => Promise<Record<string, unknown>>
	/** Выполнить выражение в странице (промис дожидается) и вернуть значение */
	evaluate: <T>(expression: string) => Promise<T>
}

const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms))

/** Открыть пустую вкладку в новом Chrome, выполнить `fn` и закрыть браузер — в том числе при ошибке */
export async function withPage<T>(fn: (page: Page) => Promise<T>): Promise<T> {
	if (!existsSync(CHROME_PATH)) throw new Error(`Chrome не найден: ${CHROME_PATH} (укажите путь в CHROME_PATH)`)
	const profile = mkdtempSync(path.join(tmpdir(), 'mvcom-cv-'))
	const chrome = spawn(
		CHROME_PATH,
		['--headless', '--no-first-run', '--no-default-browser-check', '--disable-gpu', `--user-data-dir=${profile}`, '--remote-debugging-port=0', 'about:blank'],
		{ stdio: 'ignore' }
	)
	try {
		// Порт DevTools Chrome пишет в профиль, когда готов принимать подключения
		const portFile = path.join(profile, 'DevToolsActivePort')
		for (let t = 0; !existsSync(portFile); t += 100) {
			if (t > TIMEOUT || chrome.exitCode !== null) throw new Error('Chrome не запустился')
			await sleep(100)
		}
		const [port, wsPath] = readFileSync(portFile, 'utf8').split('\n')
		const ws = new WebSocket(`ws://127.0.0.1:${port}${wsPath}`)
		await new Promise((resolve, reject) => {
			ws.addEventListener('open', resolve, { once: true })
			ws.addEventListener('error', () => reject(new Error('Нет подключения к Chrome DevTools')), { once: true })
		})

		let lastId = 0
		const pending = new Map<number, { resolve: (m: Message) => void; reject: (e: Error) => void }>()
		const waiters: { method: string; sessionId?: string; resolve: (p: Record<string, unknown>) => void }[] = []
		ws.addEventListener('message', event => {
			const msg = JSON.parse(String(event.data)) as Message
			if (msg.id !== undefined) {
				const p = pending.get(msg.id)
				pending.delete(msg.id)
				if (msg.error) p?.reject(new Error(msg.error.message))
				else p?.resolve(msg)
				return
			}
			const i = waiters.findIndex(w => w.method === msg.method && w.sessionId === msg.sessionId)
			if (i >= 0) waiters.splice(i, 1)[0].resolve(msg.params ?? {})
		})
		const call = <R>(method: string, params: Record<string, unknown> = {}, sessionId?: string) =>
			new Promise<R>((resolve, reject) => {
				const id = ++lastId
				const timer = setTimeout(() => reject(new Error(`CDP ${method}: нет ответа за ${TIMEOUT / 1000} с`)), TIMEOUT)
				pending.set(id, {
					resolve: m => (clearTimeout(timer), resolve(m.result as R)),
					reject: e => (clearTimeout(timer), reject(e)),
				})
				ws.send(JSON.stringify({ id, method, params, sessionId }))
			})

		const { targetId } = await call<{ targetId: string }>('Target.createTarget', { url: 'about:blank' })
		const { sessionId } = await call<{ sessionId: string }>('Target.attachToTarget', { targetId, flatten: true })
		const page: Page = {
			send: (method, params) => call(method, params, sessionId),
			once: method =>
				new Promise((resolve, reject) => {
					const timer = setTimeout(() => reject(new Error(`CDP: нет события ${method} за ${TIMEOUT / 1000} с`)), TIMEOUT)
					waiters.push({ method, sessionId, resolve: p => (clearTimeout(timer), resolve(p)) })
				}),
			evaluate: async <T>(expression: string) => {
				const r = await call<{ result: { value: T }; exceptionDetails?: { text: string; exception?: { description?: string } } }>(
					'Runtime.evaluate',
					{ expression, awaitPromise: true, returnByValue: true },
					sessionId
				)
				if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description ?? r.exceptionDetails.text)
				return r.result.value
			},
		}
		try {
			return await fn(page)
		} finally {
			// Штатное закрытие: Chrome сам завершает свои процессы и перестаёт писать в профиль
			await call('Browser.close').catch(() => undefined)
			ws.close()
		}
	} finally {
		const exited = new Promise(resolve => (chrome.exitCode !== null ? resolve(null) : chrome.once('exit', resolve)))
		const timer = setTimeout(() => chrome.kill('SIGKILL'), 5000)
		await exited
		clearTimeout(timer)
		// Профиль — временная папка: не удалилась сразу (дописывают дочерние процессы) — повторить, а не ронять сборку
		try {
			rmSync(profile, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 })
		} catch {
			console.warn(`Не удалось удалить временный профиль Chrome: ${profile}`)
		}
	}
}
