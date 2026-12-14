/** Неразрывный пробел между разрядами: «6 000» не должно рваться на две строки */
export const NBSP = String.fromCharCode(160)

/** Тире диапазона: «300–800», без пробелов (как в данных владельца) */
export const RANGE_DASH = '–'

/** Показатель-диапазон [от, до]: «300–800 посетителей в день» */
export type StatRange = readonly [number, number]

/** Язык числа: русская версия — «17 000», английская — «17,000» (версия сайта — i18n/locale.ts) */
export type StatLocale = 'ru' | 'en'

/** Разделитель разрядов версии — для счётчика CountUp: неразрывный пробел или запятая */
export const groupSeparator = (locale: StatLocale = 'ru') => (locale === 'en' ? ',' : NBSP)

/**
 * «6000» → «6 000» с неразрывными пробелами между разрядами (по-английски — «6,000»); диапазон [300, 800] → «300–800».
 * Без языка — русский вид, как прежде
 */
export function formatStat(value: number | StatRange, locale: StatLocale = 'ru'): string {
	if (typeof value !== 'number') return `${formatStat(value[0], locale)}${RANGE_DASH}${formatStat(value[1], locale)}`
	if (locale === 'en') return new Intl.NumberFormat('en-US', { useGrouping: true }).format(value)
	return new Intl.NumberFormat('ru-RU', { useGrouping: true }).format(value).replace(/\s/g, NBSP)
}

/** Обратная операция для строк данных: «18 000+» → { value: 18000, suffix: '+' }; «8 лет» → { 8, ' лет' }; «Февраль 2026» остаётся строкой */
export function parseStat(raw: string): { value: number | string; suffix: string } {
	const m = raw.match(/^(\d(?:[\d\s]*\d)?)(.*)$/) // \s покрывает и неразрывные пробелы между разрядами
	if (!m) return { value: raw, suffix: '' }
	return { value: Number(m[1].replace(/\s/g, '')), suffix: m[2] }
}
