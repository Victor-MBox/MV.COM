/**
 * Состояние плашки «This site is available in English» (LanguageBanner; docs/en-version-plan.md §2). Плашка открыта, если
 * основной язык браузера не русский и посетитель её ещё не закрывал. Закрытие и переход по ссылке плашки запоминаются в
 * localStorage (data/legal.ts STORAGE_INVENTORY); визит в английскую версию прячет её до перезагрузки, без записи.
 * Один стор на приложение: уведомление о cookie (CookieNotice) ждёт, пока плашка открыта, — внизу экрана одна панель.
 * Язык браузера только предлагает версию — адрес и версию он не меняет (редиректов нет)
 */

export const LANG_BANNER_KEY = 'lang-banner'

export type BannerState = 'open' | 'closed'

/** Основной язык браузера не русский: первый из navigator.languages ('en-US', 'de') */
export function prefersNonRussian(languages: readonly string[]): boolean {
	const first = languages[0]?.trim()
	return !!first && !/^ru(-|_|$)/i.test(first)
}

function readState(): BannerState {
	try {
		if (localStorage.getItem(LANG_BANNER_KEY)) return 'closed'
	} catch {
		// хранилище недоступно — решает только язык браузера
	}
	const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
	return prefersNonRussian(languages) ? 'open' : 'closed'
}

let state: BannerState | null = null
const listeners = new Set<() => void>()

function set(next: BannerState) {
	if (state === next) return
	state = next
	listeners.forEach(l => l())
}

export function subscribeBanner(listener: () => void) {
	listeners.add(listener)
	return () => {
		listeners.delete(listener)
	}
}

export function getBannerState(): BannerState {
	if (state === null) state = readState()
	return state
}

/** На сервере и при гидратации плашки нет: она только клиентская */
export const serverBannerState = (): BannerState => 'closed'

/** «Закрыть» или переход по ссылке плашки: отметка в localStorage; при недоступном хранилище — до перезагрузки */
export function dismissBanner() {
	try {
		localStorage.setItem(LANG_BANNER_KEY, '1')
	} catch {
		// приватный режим или запрет хранения — плашка покажется снова при следующем визите
	}
	set('closed')
}

/** Посетитель открыл английскую версию — про неё он знает: плашка не нужна до перезагрузки, в хранилище ничего не пишется */
export function hideBanner() {
	getBannerState()
	set('closed')
}
