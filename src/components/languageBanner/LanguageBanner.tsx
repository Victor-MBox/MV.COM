import { useEffect, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'
import { useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { dismissBanner, getBannerState, hideBanner, serverBannerState, subscribeBanner } from './bannerStore'
import { useI18n } from '../../i18n/I18nContext'
import { alternatePath } from '../../i18n/locale'
import { useIsClient } from '../../hooks/useIsClient'
import './LanguageBanner.scss'

/**
 * Плашка «This site is available in English» внизу экрана (docs/en-version-plan.md §2): на русских страницах, если язык
 * браузера не русский (bannerStore.ts). Ссылка — на ту же страницу в английской версии или на английскую главную, если
 * перевода ещё нет. Закрывается, выбор помнится. `data-nosnippet` — английский текст не попадёт в сниппет русской
 * страницы (атрибут поисковики понимают у div, span и section). Только на клиенте: в пререндеренном HTML её нет, и
 * никаких редиректов по языку — ни людям, ни роботам
 */
export default function LanguageBanner() {
	const { pathname } = useLocation()
	const { locale, ui } = useI18n()
	const state = useSyncExternalStore(subscribeBanner, getBannerState, serverBannerState)
	const client = useIsClient()
	const t = ui.languageBanner

	// Был в английской версии — плашка на русских страницах этой вкладки уже не нужна
	useEffect(() => {
		if (locale === 'en') hideBanner()
	}, [locale])

	if (!client) return null

	return createPortal(
		<AnimatePresence>
			{locale === 'ru' && state === 'open' && (
				<motion.section
					className='langBanner'
					role='region'
					aria-label={t.label}
					lang='en'
					data-nosnippet=''
					initial={{ opacity: 0, y: 24 }}
					animate={{ opacity: 1, y: 0 }}
					exit={{ opacity: 0, y: 24 }}
					transition={{ duration: 0.3, ease: [0.2, 0.7, 0.2, 1] }}
				>
					<p className='langBanner__text'>{t.text}</p>
					<a className='langBanner__link' href={alternatePath(pathname)} hrefLang='en' onClick={dismissBanner}>
						{t.link}
						<span aria-hidden='true'>→</span>
					</a>
					<button type='button' className='langBanner__close' onClick={dismissBanner} aria-label={t.close}>
						<svg viewBox='0 0 24 24' aria-hidden='true'>
							<path d='M6 6l12 12M18 6L6 18' stroke='currentColor' strokeWidth='2' strokeLinecap='round' />
						</svg>
					</button>
				</motion.section>
			)}
		</AnimatePresence>,
		document.body
	)
}
