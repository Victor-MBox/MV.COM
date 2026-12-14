import SectionHead from '../../../components/sectionHead/SectionHead'
import Reveal from '../../../components/reveal/Reveal'
import { useI18n } from '../../../i18n/I18nContext'
import '../../../components/processSteps/ProcessSteps.scss'

const COL_STAGGER = 0.09

/**
 * «Как я работаю» — только английская главная (HomeContent.format, docs/en-version-plan.md §4 «Подача»): формат
 * работы колонками с разделителями, как шаги процесса (те же классы ProcessSteps.scss), и под ними языки — честный
 * уровень английского. Вместо блоков «процесс» и «стоимость» русской главной: зарубежному работодателю и заказчику
 * важнее формат (проекты и контракты, удалённо, письменно и асинхронно), чем рублёвые цены
 */
export default function WorkFormat() {
	const { home } = useI18n()
	const format = home.format
	if (!format) return null

	return (
		<section className='section homeFormat' id='format'>
			<div className='container'>
				<SectionHead label={format.label} title={format.title} />
				<ol className='processSteps__grid homeFormat__grid'>
					{format.items.map((item, i) => (
						<Reveal as='li' key={item.title} delay={i * COL_STAGGER} className='processSteps__col'>
							<div className='processSteps__head'>
								<h3 className='processSteps__title'>{item.title}</h3>
								<span className='processSteps__num'>/{String(i + 1).padStart(2, '0')}</span>
							</div>
							<p className='processSteps__text'>{item.text}</p>
						</Reveal>
					))}
				</ol>
				<Reveal className='homeFormat__languages'>
					<dl>
						{format.languages.map(l => (
							<div key={l.label}>
								<dt>{l.label}</dt>
								<dd>{l.value}</dd>
							</div>
						))}
					</dl>
				</Reveal>
			</div>
		</section>
	)
}
