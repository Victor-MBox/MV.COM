import { useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * false — при рендере на сервере (пререндер, scripts/prerender.mjs) и во время гидратации, true — после неё и при
 * обычном клиентском рендере. Для того, чего нет в пререндеренном HTML: порталы в document.body (на сервере document
 * нет, а HTML порталов в #root не попадает — гидратация бы не сошлась)
 */
export function useIsClient() {
	return useSyncExternalStore(
		subscribe,
		() => true,
		() => false
	)
}
