import { useI18n, useLocalePath } from '../../../i18n/I18nContext'
import SectionHead from '../../../components/sectionHead/SectionHead'
import Reveal from '../../../components/reveal/Reveal'
import Button from '../../../components/button/Button'

/**
 * Кратко о разработчике (ТЗ от 21.10.2026, §10): кто будет работать над проектом — абзац и ссылка на «Обо мне».
 * Без чисел стажа и проектов, без полосы технологий и без второго фото (портрет уже в hero)
 */
export default function About() {
	const { ui, home } = useI18n()
	const paths = useLocalePath()
	return (
		<section className='section homeAbout' id='about'>
			<div className='container homeAbout__grid'>
				<SectionHead label={ui.home.about} title={home.h2.about} className='homeAbout__head' />
				<Reveal className='homeAbout__body' delay={0.08}>
					<p>{home.about.text}</p>
					{/* «Обо мне» — когда у страницы есть эта версия (в /en — пока нет: ссылка не показывается) */}
					{paths.has('/about') && (
						<Button variant='text' to={paths.to('/about')}>
							{home.about.link}
						</Button>
					)}
				</Reveal>
			</div>
		</section>
	)
}
