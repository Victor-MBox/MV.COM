import { useLocation } from 'react-router-dom'
import { useI18n } from '../../i18n/I18nContext'
import { alternatePath } from '../../i18n/locale'
import './LocaleSwitch.scss'

/**
 * Переключатель версий «RU / EN» (docs/en-version-plan.md §8) — в шапке рядом с темой и в мобильном меню. Обычная ссылка
 * `<a href>` с полной загрузкой: на ту же страницу в другой версии, а если у русской страницы перевода ещё нет — на
 * английскую главную (i18n/locale.ts alternatePath). Без флагов; текущая версия подсвечена
 */
export default function LocaleSwitch() {
	const { pathname } = useLocation()
	const { locale, ui } = useI18n()
	const target = ui.header.locale

	return (
		<a className='localeSwitch' href={alternatePath(pathname)} hrefLang={target.lang}>
			<span className={locale === 'ru' ? 'is-current' : undefined}>RU</span>
			<span className='localeSwitch__sep' aria-hidden='true'>
				/
			</span>
			<span className={locale === 'en' ? 'is-current' : undefined}>EN</span>
			<span className='srOnly' lang={target.lang}>
				{target.label}
			</span>
		</a>
	)
}
