import { Fragment, useEffect, useState } from 'react'
import type { ReactNode } from 'react'
import { useContactModal } from '../../components/contactModal/ContactModalContext'
import Cursor from '../../components/cursor/Cursor'
import { getLenis, useLenis } from '../../hooks/useLenis'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { HomeSection } from '../../data/home'
import { useI18n } from '../../i18n/I18nContext'
import ProcessSteps from '../../components/processSteps/ProcessSteps'
import PricingBlock from '../../components/pricingBlock/PricingBlock'
import Hero from './sections/Hero'
import Projects from './sections/Projects'
import Services from './sections/Services'
import About from './sections/About'
import Faq from './sections/Faq'
import WorkFormat from './sections/WorkFormat'
import './HomePage.scss'

/** Секции под hero по ключам HomeContent.sections: у версий свой набор и порядок */
const SECTIONS: Record<HomeSection, ReactNode> = {
	projects: <Projects />,
	services: <Services />,
	process: <ProcessSteps />,
	pricing: <PricingBlock />,
	format: <WorkFormat />,
	about: <About />,
	faq: <Faq />,
}

/** Интро hero проигрывается один раз за сессию (docs/design-spec-home4.md §6.1) */
const INTRO_KEY = 'home-intro-played'

function readIntroPlayed() {
	try {
		return sessionStorage.getItem(INTRO_KEY) === '1'
	} catch {
		return false
	}
}

/**
 * Главная (docs/design-spec-home4.md — композиция Portilo; структура по ТЗ от 21.10.2026 «содержание и коммерческая
 * структура»): предложение → реальные проекты → шесть услуг → процесс → стоимость и условия → кратко о разработчике →
 * пять вопросов; форма первого обращения — в общем футере. Процесс и цены — общие компоненты ProcessSteps и
 * PricingBlock (они же на /services). Класс `home-intro` на body — стаггер шапки при первой загрузке; при входе на сайт
 * с главной его ставит ещё до отрисовки инлайн-скрипт index.html (тот же INTRO_KEY), здесь — при переходе на главную.
 * Lenis живёт, пока смонтирована страница.
 */
export default function HomePage() {
	const { isOpen } = useContactModal()
	const [introPlayed] = useState(readIntroPlayed)
	useLenis()
	const { home, meta } = useI18n()
	useDocumentMeta(meta.home)

	useEffect(() => {
		if (!introPlayed) document.body.classList.add('home-intro')
		try {
			sessionStorage.setItem(INTRO_KEY, '1')
		} catch {
			// приватный режим — интро просто сыграет ещё раз
		}
		return () => document.body.classList.remove('home-intro')
	}, [introPlayed])

	// Пока открыта модалка, плавный скролл стоит (иначе колесо «прокручивает» страницу под оверлеем)
	useEffect(() => {
		const lenis = getLenis()
		if (!lenis) return
		if (isOpen) lenis.stop()
		else lenis.start()
	}, [isOpen])

	return (
		<div className='home'>
			<Hero instant={introPlayed} />
			{home.sections.map(key => (
				<Fragment key={key}>{SECTIONS[key]}</Fragment>
			))}
			<Cursor />
		</div>
	)
}
