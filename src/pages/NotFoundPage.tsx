import SplitLines from '../components/splitLines/SplitLines'
import Reveal from '../components/reveal/Reveal'
import Button from '../components/button/Button'
import { useDocumentMeta } from '../hooks/useDocumentMeta'
import { useI18n, useLocalePath } from '../i18n/I18nContext'
import './NotFoundPage.scss'

/**
 * 404 (docs/design-spec.md §9): девиз «Страницы нет.» кеглем финала главной, строка текста и две текстовые ссылки.
 * Мета — «Страница не найдена» с noindex и без canonical; HTTP-статус 404 отдаёт хостинг, не приложение
 */
export default function NotFoundPage() {
	const { ui, meta } = useI18n()
	const paths = useLocalePath()
	useDocumentMeta(meta.notFound)
	return (
		<section className='section notFound'>
			<div className='container notFound__in'>
				<SplitLines as='h1' className='notFound__title' lines={ui.notFound.lines} trigger='now' />
				<Reveal className='notFound__text' delay={0.16}>
					<p>{ui.notFound.text}</p>
				</Reveal>
				<Reveal className='notFound__actions' delay={0.24}>
					<Button variant='text' to={paths.to('/')}>
						{ui.notFound.home}
					</Button>
					{paths.has('/services') && (
						<Button variant='text' to={paths.to('/services')}>
							{ui.notFound.services}
						</Button>
					)}
				</Reveal>
			</div>
		</section>
	)
}
