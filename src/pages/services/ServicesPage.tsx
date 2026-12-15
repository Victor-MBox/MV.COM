import { Link } from 'react-router-dom'
import PageHead from '../../components/pageHead/PageHead'
import OfferGrid, { CatalogFooter } from '../../components/offerGrid/OfferGrid'
import PricingBlock from '../../components/pricingBlock/PricingBlock'
import ProcessSteps from '../../components/processSteps/ProcessSteps'
import SectionHead from '../../components/sectionHead/SectionHead'
import DimAccordion from '../../components/dimAccordion/DimAccordion'
import Reveal from '../../components/reveal/Reveal'
import Button from '../../components/button/Button'
import { useContactModal } from '../../components/contactModal/ContactModalContext'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import type { CatalogGroup } from '../../data/offers'
import { useI18n, useLocalePath } from '../../i18n/I18nContext'
import './ServicesPage.scss'

/** Якорь секции группы каталога — те же id, что у секций ниже */
const groupAnchor = (key: string) => `catalog-${key}`

/**
 * Оглавление каталога в правой колонке шапки (правка владельца от 22.10.2026: справа от H1 было пусто): группы
 * со счётчиком услуг — тихие строки моно без акцента, ссылки на секции этой же страницы (плавная прокрутка — ScrollToTop)
 */
function CatalogIndex({ groups }: { groups: CatalogGroup[] }) {
	const { ui } = useI18n()
	const paths = useLocalePath()
	return (
		<nav className='servicesPage__index' aria-label={ui.services.index}>
			<p className='servicesPage__indexLabel'>
				<span aria-hidden='true'>//</span>
				{` ${ui.services.indexLabel}`}
			</p>
			<ul>
				{groups.map(g => (
					<li key={g.key}>
						<Link to={paths.to(`/services#${groupAnchor(g.key)}`)}>
							<span className='servicesPage__indexTitle'>{g.title.text}</span>
							<span className='servicesPage__indexMeta'>
								{ui.services.count(g.offers.length)}
								<span aria-hidden='true'> ↓</span>
							</span>
						</Link>
					</li>
				))}
			</ul>
		</nav>
	)
}

/**
 * Услуги (content.md §5.2; docs/design-spec.md §9): шапка с оглавлением каталога справа → каталог группами под видимыми H2
 * (русский — три: сайты и приложения, интеграции и поддержка, продвижение и аналитика со ссылкой на обзор продвижения;
 * английский — две, без продвижения; карточки с мини-интерфейсами), под последней группой оговорка и строка для
 * агентств → стоимость и условия → ответственность и процесс → все вопросы аккордеоном (#faq, сюда ведёт «Другие
 * вопросы» с главной и /contacts; в английской версии вопросов нет). Данные — каталог версии (bundle.catalog)
 */
export default function ServicesPage() {
	const { open } = useContactModal()
	const { ui, home, meta, catalog } = useI18n()
	useDocumentMeta(meta.services)
	const groups = catalog.groups
	const faq = catalog.faq.map(f => ({ id: f.key, title: f.q, content: <p>{f.a}</p> }))
	const last = groups.length - 1

	return (
		<div className='servicesPage'>
			<PageHead
				label={ui.services.label}
				title={ui.services.title}
				lead={ui.services.lead}
				actions={<Button onClick={() => open()}>{home.headerCta}</Button>}
				aside={groups.length > 1 && <CatalogIndex groups={groups} />}
			/>

			{groups.map((group, i) => (
				<section className='section' id={groupAnchor(group.key)} key={group.key} aria-labelledby={`${groupAnchor(group.key)}-title`}>
					<div className='container'>
						<SectionHead label={group.label} title={group.title} action={group.link} titleId={`${groupAnchor(group.key)}-title`} />
						<OfferGrid offers={group.offers} spacious label={group.title.text} />
						{i === last && <CatalogFooter />}
					</div>
				</section>
			))}

			<PricingBlock />

			<ProcessSteps />

			{faq.length > 0 && (
				<section className='section' id='faq'>
					<div className='container servicesPage__faq'>
						<SectionHead label={ui.services.faqLabel} title={ui.services.faq} />
						<Reveal>
							<DimAccordion idPrefix='faq' items={faq} multiple />
						</Reveal>
					</div>
				</section>
			)}
		</div>
	)
}
