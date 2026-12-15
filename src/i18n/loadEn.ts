import type { Bundle } from './bundle'

/** Промис с отметкой состояния — тот же протокол, что React ставит промисам в use(): готовый читается без ожидания */
type Tracked = Promise<Bundle> & { status?: 'pending' | 'fulfilled' | 'rejected'; value?: Bundle; reason?: unknown }

let loading: Tracked | null = null

/**
 * Английский набор (i18n/en.ts) — отдельный чанк по динамическому импорту. Один промис на страницу: main.tsx и
 * entry-server.tsx дожидаются его до рендера /en-адреса, поэтому use() в App получает уже готовый набор и ни гидратация,
 * ни пререндер не приостанавливаются. Переход на /en по ссылке внутри приложения (без перезагрузки) — use()
 * приостановит рендер до загрузки чанка: навигации react-router идут в transition, на экране остаётся прежняя страница.
 * Сбой загрузки — промис сбрасывается, следующий вызов пробует снова
 */
export function loadEn(): Promise<Bundle> {
	if (!loading) {
		const p: Tracked = import('./en').then(
			m => {
				p.status = 'fulfilled'
				p.value = m.EN
				return m.EN
			},
			(e: unknown) => {
				p.status = 'rejected'
				p.reason = e
				loading = null
				throw e
			}
		)
		loading = p
	}
	return loading
}
