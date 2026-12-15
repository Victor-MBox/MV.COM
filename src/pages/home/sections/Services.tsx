import SectionHead from '../../../components/sectionHead/SectionHead'
import OfferGrid, { CatalogFooter, MoreOffers, ServiceCards } from '../../../components/offerGrid/OfferGrid'
import { useI18n, useLocalePath } from '../../../i18n/I18nContext'

/**
 * Услуги (ТЗ от 21.10.2026, §7): шесть основных карточек — тот же каталог с иллюстрациями услуг, что в первой группе
 * /services (там с бо́льшими полями). Под ними — оговорка, «Также могу помочь» с пятью ссылками на новые услуги
 * (ТЗ от 22.10.2026, §4: без второго каталога из 11 карточек) и строка для агентств. Сцены иллюстраций играют при
 * появлении карточки и по ховеру/фокусу — OfferGrid. Английская главная — свои карточки без цен и страниц
 * (HomeContent.services, ServiceCards); «Все услуги» — когда у каталога есть эта версия
 */
export default function Services() {
	const { ui, home } = useI18n()
	const paths = useLocalePath()
	const all = paths.has('/services') ? { label: ui.home.allServices, to: paths.to('/services') } : undefined

	return (
		<section className='section' id='services'>
			<div className='container'>
				<SectionHead label={ui.home.services} title={home.h2.services} action={all} />
				{home.services ? (
					<ServiceCards cards={home.services.cards} agencies={home.services.agencies} />
				) : (
					<>
						<OfferGrid />
						<CatalogFooter>
							<MoreOffers />
						</CatalogFooter>
					</>
				)}
			</div>
		</section>
	)
}
