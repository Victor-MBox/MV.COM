import { Fragment } from 'react'
import PageHead from '../../components/pageHead/PageHead'
import SectionHead from '../../components/sectionHead/SectionHead'
import DimAccordion from '../../components/dimAccordion/DimAccordion'
import Reveal from '../../components/reveal/Reveal'
import Button from '../../components/button/Button'
import Chip from '../../components/chip/Chip'
import LanguageList from '../../components/languageList/LanguageList'
import { useContactModal } from '../../components/contactModal/ContactModalContext'
import { CONTACT_LINKS } from '../../data/contacts'
import portraitDark from '../../resources/victor-about.webp'
import portraitLight from '../../resources/victor-about-light.webp'
import { useTheme } from '../../hooks/useTheme'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useI18n, useLocalePath } from '../../i18n/I18nContext'
import './AboutPage.scss'

/**
 * «Обо мне» (ТЗ от 21.10.2026 «реальный опыт» и правка того же дня; docs/design-spec.md §9): представление с фото →
 * опыт аккордеоном → задачи → технологии → для агентств и команд; финал — общий футер. Проектов здесь нет — они
 * в портфолио. Тексты — набор версии (bundle.about: data/about.ts, английская пара — about.en.ts), мета — bundle.meta.
 * Ссылки — в своей версии (useLocalePath); на страницу без перевода — не показываются. Первая кнопка — резюме версии
 * (русский PDF владельца, английское CV — с 14.12.2026), без резюме — окно связи; в английском блоке для команд — языки.
 * Опыт не прячется за Reveal: содержание видно без декоративной анимации
 */
export default function AboutPage() {
	const { open } = useContactModal()
	const { isLight } = useTheme()
	const { about, meta } = useI18n()
	const paths = useLocalePath()
	useDocumentMeta(meta.about)
	const { intro, sections: S, teams } = about

	const experience = about.experience.map((e, i) => ({
		id: e.from,
		number: String(i + 1).padStart(2, '0'),
		title: e.title,
		meta: `${e.role} · ${about.period(e)}`,
		content: (
			<ul className='aboutPage__details'>
				{e.details.map(d => (
					<li key={d}>{d}</li>
				))}
			</ul>
		),
	}))

	return (
		<div className='aboutPage'>
			<PageHead
				label={intro.label}
				title={{ text: intro.title }}
				lead={intro.text}
				meta={intro.role.split(' · ').map((part, i) => (
					// Переносится только после «·»: «PHP / Laravel / React» не рвётся на узком экране
					<Fragment key={part}>
						{i > 0 && ' · '}
						<span className='aboutPage__nowrap'>{part}</span>
					</Fragment>
				))}
				asideFirst
				actions={
					<>
						{intro.resume ? (
							<Button href={intro.resume.href} newTab arrow arrowGlyph='↗'>
								{intro.resume.label}
							</Button>
						) : (
							<Button arrow onClick={() => open()}>
								{intro.contact}
							</Button>
						)}
						<Button variant='secondary' to={paths.to(intro.works.to)}>
							{intro.works.label}
						</Button>
					</>
				}
				aside={
					<div className='aboutPage__photo'>
						<img src={isLight ? portraitLight : portraitDark} alt={intro.photoAlt} width={720} height={900} />
					</div>
				}
			/>

			<section className='section' id='experience'>
				<div className='container'>
					<SectionHead label={S.experience.label} title={S.experience.title} />
					<DimAccordion idPrefix='exp' items={experience} defaultOpen={[experience[0].id]} />
				</div>
			</section>

			<section className='section' id='areas'>
				<div className='container'>
					<SectionHead label={S.areas.label} title={S.areas.title} />
					<ul className='aboutPage__areas'>
						{about.areas.map((a, i) => (
							<Reveal as='li' key={a.title} index={i} className='aboutPage__area'>
								<span className='aboutPage__num' aria-hidden='true'>
									{String(i + 1).padStart(2, '0')}
								</span>
								<h3 className='aboutPage__h3'>{a.title}</h3>
								<p>{a.text}</p>
							</Reveal>
						))}
					</ul>
				</div>
			</section>

			<section className='section' id='stack'>
				<div className='container'>
					<SectionHead label={S.stack.label} title={S.stack.title} lead={about.stack.lead} />
					<Reveal>
						<ul className='aboutPage__stack'>
							{about.stack.groups.map(g => (
								<li key={g.title} className='aboutPage__stackRow'>
									<h3 className='aboutPage__stackTitle'>{g.title}</h3>
									<ul className='aboutPage__chips'>
										{g.items.map(i => (
											<Chip as='li' key={i}>
												{i}
											</Chip>
										))}
									</ul>
								</li>
							))}
						</ul>
						<p className='aboutPage__also'>{about.stack.also}</p>
					</Reveal>
				</div>
			</section>

			<section className='section' id='teams'>
				<div className='container'>
					<SectionHead label={S.teams.label} title={S.teams.title} lead={teams.text} />
					{about.languages && (
						<Reveal className='aboutPage__languages'>
							<LanguageList items={about.languages} />
						</Reveal>
					)}
					<Reveal className='aboutPage__actions'>
						<Button variant='secondary' arrow onClick={() => open(teams.topic)}>
							{teams.cta}
						</Button>
						<Button variant='text' href={CONTACT_LINKS.github} arrowGlyph='↗'>
							{teams.github}
						</Button>
						{paths.has(teams.agencies.to) && (
							<Button variant='text' to={paths.to(teams.agencies.to)}>
								{teams.agencies.label}
							</Button>
						)}
					</Reveal>
				</div>
			</section>
		</div>
	)
}
