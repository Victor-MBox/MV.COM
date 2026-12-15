import { useMemo, useState } from 'react'
import { AnimatePresence, LayoutGroup, motion } from 'framer-motion'
import PageHead from '../../components/pageHead/PageHead'
import CaseCard from '../../components/caseCard/CaseCard'
import CaseStack from '../../components/caseStack/CaseStack'
import { PROJECTS, PROJECT_CATEGORIES } from '../../data/projects'
import type { Project } from '../../data/projects'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useI18n } from '../../i18n/I18nContext'
import './PortfolioPage.scss'

/** Фильтр «все категории» — отдельное значение, а не подпись: подпись берётся из словаря версии */
const ALL = ''
/**
 * Фильтры по категориям появляются, когда проектов достаточно, чтобы их было по чему фильтровать (§9). Подписи
 * фильтров — названия категорий из PROJECTS, по-русски: в английской версии их нужно перевести, когда проектов станет восемь
 */
const FILTERS_FROM = 8
const EASE_OUT = [0.2, 0.7, 0.2, 1] as const

/** Широкая карточка — у главного кейса и у проектов с живой обложкой (`preview`): узкая карточка обложку не показывает */
const isWide = (p: Project) => !!p.featured || !!p.preview

/**
 * Портфолио (docs/design-spec.md §9): шапка → фильтры-чипы (от восьми проектов) → широкие карточки (главный кейс первым,
 * дальше проекты с живой обложкой в порядке PROJECTS — 29.10.2026, ТЗ docs/rgs-case-page-spec.md §7; с 30.10.2026 стопкой
 * CaseStack: следующая наезжает на залипшую предыдущую) → сетка CaseCard
 * в две колонки для проектов без живой обложки. Под фильтром широких нет — все карточки сеткой. Страница работает и
 * с одним проектом, и с десятком
 */
export default function PortfolioPage() {
	const [category, setCategory] = useState(ALL)
	const { ui, meta } = useI18n()
	const t = ui.portfolio
	useDocumentMeta(meta.portfolio)
	const showFilters = PROJECTS.length >= FILTERS_FROM

	const projects = useMemo(
		() => (category === ALL ? PROJECTS : PROJECTS.filter(p => p.categories.includes(category))),
		[category]
	)
	const wide = category === ALL ? projects.filter(isWide).sort((a, b) => Number(!!b.featured) - Number(!!a.featured)) : []
	const rest = projects.filter(p => !wide.includes(p))

	return (
		<div className='portfolioPage'>
			<PageHead label={t.label} title={t.title} lead={t.lead} />

			<section className='section' id='projects' aria-label={t.projects}>
				<div className='container'>
					{showFilters && (
						<ul className='portfolioPage__filters' role='tablist' aria-label={t.filter}>
							{[ALL, ...PROJECT_CATEGORIES].map(c => {
								const isActive = c === category
								return (
									<li key={c}>
										<button
											type='button'
											role='tab'
											aria-selected={isActive}
											className={`portfolioPage__filter${isActive ? ' is-active' : ''}`}
											onClick={() => setCategory(c)}
										>
											{c || t.all}
										</button>
									</li>
								)
							})}
						</ul>
					)}

					{wide.length > 0 && (
						<CaseStack className='portfolioPage__featured'>
							{wide.map(p => (
								<CaseCard key={p.slug} project={p} wide />
							))}
						</CaseStack>
					)}

					{rest.length > 0 && (
						<LayoutGroup>
							<ul className='portfolioPage__grid'>
								<AnimatePresence mode='popLayout' initial={false}>
									{rest.map((p, i) => (
										<motion.li
											key={p.slug}
											layout
											initial={{ opacity: 0, y: 24 }}
											whileInView={{ opacity: 1, y: 0 }}
											viewport={{ once: true, amount: 0.15 }}
											exit={{ opacity: 0, scale: 0.98 }}
											transition={{ duration: 0.36, ease: EASE_OUT, delay: Math.min(i, 7) * 0.06 }}
										>
											<CaseCard project={p} />
										</motion.li>
									))}
								</AnimatePresence>
							</ul>
						</LayoutGroup>
					)}
				</div>
			</section>
		</div>
	)
}
