import { PROJECTS } from '../../../data/projects'
import { PROJECTS_ANCHOR } from '../../../data/home'
import { useI18n, useLocalePath } from '../../../i18n/I18nContext'
import SectionHead from '../../../components/sectionHead/SectionHead'
import CaseCard from '../../../components/caseCard/CaseCard'
import CaseStack from '../../../components/caseStack/CaseStack'

/** Главный кейс первым, остальные — в порядке PROJECTS */
const ITEMS = [...PROJECTS].sort((a, b) => Number(!!b.featured) - Number(!!a.featured))

/**
 * Проекты (ТЗ от 21.10.2026, §6): только настоящие кейсы из PROJECTS — широкой карточкой каждый, без слайдера, пустых
 * слайдов и примеров-плейсхолдеров; с 30.10.2026 карточки идут стопкой (CaseStack: следующая наезжает на залипшую
 * предыдущую). «Все проекты» — только когда кейсов больше одного. На секцию ведёт
 * «Посмотреть проекты» из hero: id постоянный (PROJECTS_ANCHOR), tabIndex −1 — чтобы принять фокус после перехода
 */
export default function Projects() {
	const { ui, home } = useI18n()
	const paths = useLocalePath()
	if (ITEMS.length === 0) return null
	// «Все проекты» — когда кейсов больше одного и у портфолио есть эта версия (в /en — с 14.12.2026)
	const all = ITEMS.length > 1 && paths.has('/portfolio') ? { label: ui.home.allProjects, to: paths.to('/portfolio') } : undefined

	return (
		<section className='section homeProjects' id={PROJECTS_ANCHOR} tabIndex={-1} aria-labelledby='home-projects-title'>
			<div className='container'>
				<SectionHead
					label={ui.home.projects}
					title={home.h2.projects}
					titleId='home-projects-title'
					action={all}
				/>
				<CaseStack>
					{ITEMS.map(p => (
						<CaseCard key={p.slug} project={p} teaser />
					))}
				</CaseStack>
			</div>
		</section>
	)
}
