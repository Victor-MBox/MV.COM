import { useEffect, useRef, useState } from 'react'
import type { ReactNode } from 'react'
import { CATALOG_COPY } from '../../data/home'
import { AGENCIES_KEY, CATALOG, MORE_OFFERS, offerPath } from '../../data/offers'
import type { Offer } from '../../data/offers'
import type { ServiceCard } from '../../data/home'
import { offerNumberIn } from '../../data/catalog'
import Box from '../box/Box'
import Button from '../button/Button'
import MiniUi from '../miniUi/MiniUi'
import { miniUiVariant } from '../miniUi/variants'
import type { MiniUiVariant } from '../miniUi/variants'
import Reveal from '../reveal/Reveal'
import { MQ, useMediaQuery } from '../../hooks/useMediaQuery'
import { useI18n, useLocalePath } from '../../i18n/I18nContext'
import './OfferGrid.scss'

type Props = {
	/** Карточки; по умолчанию — шесть основных услуг CATALOG (главная) */
	offers?: Offer[]
	/** /services и обзор продвижения: больше воздуха между карточками и внутри них */
	spacious?: boolean
	/** Подпись списка для диктора */
	label?: string
}

/** Длительность сцены мини-интерфейса (самая длинная — два пульса статуса по 1.6 с) и сдвиг соседних колонок */
const SCENE_MS = 3400
const COLUMN_DELAY_MS = 300

/** Слова с дефисом не рвутся на нём: «Личный кабинет или веб-/сервис» переносится целым словом */
const keepHyphenated = (text: string) =>
	text.split(' ').map((word, i) => (
		<span key={i}>
			{i > 0 && ' '}
			{word.includes('-') ? <span className='offerGrid__nowrap'>{word}</span> : word}
		</span>
	))

/**
 * Иллюстрация услуги (MiniUi — та же, что в шапке страницы услуги): сцена микроанимаций играет один раз, когда карточка
 * появилась на экране (класс is-playing на .miniUiHost, со сдвигом по колонке), и снимается после сцены или когда карточка
 * ушла с экрана — сцены не крутятся одновременно и вне экрана. Повтор — по ховеру и фокусу карточки (MiniUi.scss). При
 * reduced-motion наблюдателя нет: стоит исходная композиция
 */
function OfferScene({ variant, column }: { variant: MiniUiVariant; column: number }) {
	const ref = useRef<HTMLDivElement>(null)
	const reduced = useMediaQuery(MQ.reduced)
	const [playing, setPlaying] = useState(false)

	useEffect(() => {
		const el = ref.current
		if (!el || reduced) return
		let start = 0
		let stop = 0
		const io = new IntersectionObserver(
			([entry]) => {
				window.clearTimeout(start)
				window.clearTimeout(stop)
				if (!entry.isIntersecting) {
					setPlaying(false)
					return
				}
				start = window.setTimeout(() => {
					setPlaying(true)
					stop = window.setTimeout(() => setPlaying(false), SCENE_MS)
				}, column * COLUMN_DELAY_MS)
			},
			{ threshold: 0.6 }
		)
		io.observe(el)
		return () => {
			io.disconnect()
			window.clearTimeout(start)
			window.clearTimeout(stop)
		}
	}, [reduced, column])

	return (
		<div ref={ref} className={`offerGrid__slot miniUiHost${playing && !reduced ? ' is-playing' : ''}`}>
			<MiniUi variant={variant} />
		</div>
	)
}

/**
 * Цена карточки: одной строкой «от 90 000 ₽ · 2–3 недели» (хвост — срок или условие cardNote: «одна платформа, готовые
 * дизайн и API») либо строки «подпись над ценой» (prices) и срок отдельно. cardPrice — одна строка вместо строк
 * prices (SEO: только ежемесячный тариф). Под ценой — cardFoot («Рекламный бюджет оплачивается отдельно»)
 */
function OfferPrice({ offer }: { offer: Offer }) {
	const { ui } = useI18n()
	const single = offer.cardPrice ?? (offer.prices ? undefined : offer.priceFrom)
	if (single) {
		const tail = offer.cardNote ?? (offer.hideTermOnCard ? undefined : offer.term)
		return (
			<p className='offerGrid__price'>
				{single}
				{tail && <span className='offerGrid__term'> · {tail}</span>}
			</p>
		)
	}
	return (
		<dl className='offerGrid__prices'>
			{offer.prices?.map(p => (
				<div key={p.label}>
					<dt>{p.label}</dt>
					<dd className='offerGrid__price'>{p.price}</dd>
				</div>
			))}
			{!offer.hideTermOnCard && (
				<div>
					<dt>{offer.termLabel ?? ui.offerGrid.term}</dt>
					<dd className='offerGrid__term'>{offer.term}</dd>
				</div>
			)}
		</dl>
	)
}

/**
 * Сетка карточек услуг (ТЗ от 21.10.2026, §7; группы и новые карточки — ТЗ от 22.10.2026, §4): карточка — номер услуги
 * (offerNumber, один и тот же в шапке её страницы) в одной строке с названием (правка владельца от 22.10.2026), описание, цена и условия видны сразу, без ховера и
 * переключателей, иллюстрация услуги, круг со стрелкой. Вся карточка — ссылка на страницу услуги, внутри нет других
 * интерактивных элементов. Сетка 3 → 2 (≤1200) → 1 (≤640, иллюстрации скрыты). Оговорка и строка для агентств под
 * сеткой — CatalogFooter. Номер — по каталогу версии (bundle.catalog.offers), ссылка — адрес страницы в этой версии
 */
export default function OfferGrid({ offers = CATALOG, spacious = false, label }: Props) {
	const { ui, catalog } = useI18n()
	const paths = useLocalePath()
	return (
		<ul className={`offerGrid__list${spacious ? ' offerGrid__list--spacious' : ''}`} aria-label={label ?? ui.offerGrid.label}>
			{offers.map((offer, i) => {
				const variant = miniUiVariant(offer.key)
				return (
					<Reveal as='li' key={offer.key} index={i}>
						<Box to={paths.to(offerPath(offer))} className='offerGrid__card' glow cursor={ui.cursor.open}>
							{variant && <OfferScene variant={variant} column={i % 3} />}
							<div className='offerGrid__head'>
								<span className='offerGrid__num' aria-hidden='true'>
									{offerNumberIn(catalog.offers, offer)}
								</span>
								<h3 className='offerGrid__title'>{keepHyphenated(offer.title)}</h3>
							</div>
							<p className='offerGrid__line'>{offer.line}</p>
							<div className='offerGrid__foot'>
								<div className='offerGrid__priceCol'>
									<OfferPrice offer={offer} />
									{offer.cardFoot && <p className='offerGrid__cardFoot'>{offer.cardFoot}</p>}
								</div>
								<span className='offerGrid__arrow' aria-hidden='true'>
									↗
								</span>
							</div>
						</Box>
					</Reveal>
				)
			})}
		</ul>
	)
}

/**
 * Строка для агентств под сеткой (CatalogFooter и карточки главной /en): текст и ссылка на страницу оффера агентств в
 * этой версии; нет страницы в версии — только текст
 */
function AgenciesRow({ text }: { text: string }) {
	const { catalog } = useI18n()
	const paths = useLocalePath()
	const agencies = catalog.offers.find(o => o.key === AGENCIES_KEY)
	const to = agencies && offerPath(agencies)
	return (
		<div className='offerGrid__agencies'>
			<p>{text}</p>
			{to && paths.has(to) && (
				<Button variant='text' to={paths.to(to)}>
					{catalog.copy.agenciesLink}
				</Button>
			)}
		</div>
	)
}

/**
 * Карточки услуг без цены (английская главная, HomeContent.services; набор утверждён владельцем 14.12.2026): номер,
 * название, описание и иллюстрация — та же сетка и сцена, что у каталога. Карточка ведёт на страницу услуги, если она
 * есть в этой версии (с 14.12.2026 — все пять), иначе это просто карточка. Под сеткой — строка для агентств
 */
export function ServiceCards({ cards, agencies }: { cards: ServiceCard[]; agencies: string }) {
	const { ui } = useI18n()
	const paths = useLocalePath()
	return (
		<>
			<ul className='offerGrid__list' aria-label={ui.offerGrid.label}>
				{cards.map((card, i) => {
					const to = paths.has(card.to) ? paths.to(card.to) : undefined
					return (
						<Reveal as='li' key={card.key} index={i}>
							<Box to={to} className='offerGrid__card' glow cursor={to && ui.cursor.open}>
								<OfferScene variant={card.visual} column={i % 3} />
								<div className='offerGrid__head'>
									<span className='offerGrid__num' aria-hidden='true'>
										{String(i + 1).padStart(2, '0')}
									</span>
									<h3 className='offerGrid__title'>{card.title}</h3>
								</div>
								<p className='offerGrid__line'>{card.line}</p>
								{to && (
									<div className='offerGrid__foot offerGrid__foot--end'>
										<span className='offerGrid__arrow' aria-hidden='true'>
											↗
										</span>
									</div>
								)}
							</Box>
						</Reveal>
					)
				})}
			</ul>
			<div className='offerGrid__tail'>
				<AgenciesRow text={agencies} />
			</div>
		</>
	)
}

/** «Также могу помочь» (главная, ТЗ от 22.10.2026, §4): пять новых услуг обычными ссылками, без второго каталога */
export function MoreOffers() {
	return (
		<div className='offerGrid__more'>
			<p className='offerGrid__moreLabel'>{CATALOG_COPY.more}</p>
			<ul className='offerGrid__moreList' aria-label={CATALOG_COPY.more}>
				{MORE_OFFERS.map(o => (
					<li key={o.key}>
						<Button variant='text' to={offerPath(o)}>
							{o.title}
						</Button>
					</li>
				))}
			</ul>
		</div>
	)
}

/**
 * Под сеткой каталога: оговорка про ориентиры, слот (ссылки «Также могу помочь» на главной) и строка для агентств —
 * тексты каталога версии
 */
export function CatalogFooter({ children }: { children?: ReactNode }) {
	const { catalog } = useI18n()
	return (
		<div className='offerGrid__tail'>
			<p className='offerGrid__note'>{catalog.copy.note}</p>
			{children}
			<AgenciesRow text={catalog.copy.agencies} />
		</div>
	)
}
