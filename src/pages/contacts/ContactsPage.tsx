import { useState } from 'react'
import PageHead from '../../components/pageHead/PageHead'
import SectionHead from '../../components/sectionHead/SectionHead'
import LeadForm from '../../components/leadForm/LeadForm'
import DimAccordion from '../../components/dimAccordion/DimAccordion'
import Reveal from '../../components/reveal/Reveal'
import DirectContactsList from '../../components/directContacts/DirectContactsList'
import LanguageList from '../../components/languageList/LanguageList'
import { CONTACTS, CONTACT_LINKS } from '../../data/contacts'
import type { DirectContacts } from '../../data/contacts'
import { CONTACTS_FAQ_KEYS, getFaq } from '../../data/faq'
import { FORM_COPY } from '../../data/leadForm'
import { useFormVisible } from '../../components/leadForm/useDeliveryReady'
import { useDocumentMeta } from '../../hooks/useDocumentMeta'
import { useI18n } from '../../i18n/I18nContext'
import type { Ui } from '../../i18n/ui.ru'
import './ContactsPage.scss'

type Channel = {
	key: string
	label: string
	value: string
	href: string
	/** Что уходит в буфер; без поля кнопки копирования нет */
	copy?: string
	hint: string
}

// Порядок — решение владельца от 22.10.2026: MAX, почта, Telegram, телефон. У MAX нет имени пользователя —
// вместо него «Открыть чат», копировать нечего. Подписи — ui.contacts
const channels = (t: Ui['contacts']): Channel[] => [
	{
		key: 'max',
		label: 'MAX',
		value: t.max.value,
		href: CONTACT_LINKS.max,
		hint: t.max.hint,
	},
	{
		key: 'email',
		label: t.email.label,
		value: CONTACTS.email,
		href: CONTACT_LINKS.email,
		copy: CONTACTS.email,
		hint: t.email.hint,
	},
	{
		key: 'telegram',
		label: 'Telegram',
		value: `@${CONTACTS.telegram}`,
		href: CONTACT_LINKS.telegram,
		copy: `@${CONTACTS.telegram}`,
		hint: t.telegram.hint,
	},
	{
		key: 'phone',
		label: t.phone.label,
		value: CONTACTS.phoneLabel,
		href: CONTACT_LINKS.phone,
		copy: CONTACTS.phone,
		hint: t.phone.hint,
	},
]

const COPIED_MS = 1600

/**
 * Контакты (docs/design-spec.md §9; ТЗ от 21.10.2026, §14). Русская версия — форма заявки и каналы (FormContacts),
 * английская — прямые контакты без формы (DirectContactsPage, bundle.direct: формы в /en нет до документов,
 * docs/en-version-plan.md §6). Футер здесь без формы и без блока контактов — второй раз они не повторяются
 * (SiteFooter сравнивает путь без префикса языка)
 */
export default function ContactsPage() {
	const { direct } = useI18n()
	return direct ? <DirectContactsPage direct={direct} /> : <FormContacts />
}

/** Строка GitHub под каналами: ссылка на код, а не канал для заказа */
function CodeLink({ label, className }: { label: string; className?: string }) {
	return (
		<p className={className ? `contactsPage__code ${className}` : 'contactsPage__code'}>
			{label}
			{'\u00a0'}
			<a href={CONTACT_LINKS.github} target='_blank' rel='noopener noreferrer'>
				github.com/{CONTACTS.github}
				<span aria-hidden='true'> ↗</span>
			</a>
		</p>
	)
}

/** Статус в шапке: «Открыт для проектов» с точкой и формат работы */
function Status({ t }: { t: Ui['contacts'] }) {
	return (
		<div className='contactsPage__status'>
			<p className='contactsPage__statusLine'>
				<i aria-hidden='true' />
				{t.status}
			</p>
			<p className='contactsPage__place'>{t.place}</p>
		</div>
	)
}

/**
 * Русская версия: шапка со статусом → каналы строками (с 22.10.2026 MAX — первый, дальше почта, Telegram и телефон —
 * настоящие из contacts.ts, кроме MAX с копированием в буфер), под ними GitHub; справа форма первого обращения
 * в единственной панели страницы → четыре вопроса аккордеоном
 */
function FormContacts() {
	const [copied, setCopied] = useState<string | null>(null)
	const { ui, meta } = useI18n()
	const t = ui.contacts
	const formVisible = useFormVisible()
	useDocumentMeta(meta.contacts)
	const faq = getFaq(CONTACTS_FAQ_KEYS).map(f => ({ id: f.key, title: f.q, content: <p>{f.a}</p> }))

	const copy = async (ch: Channel) => {
		if (!ch.copy) return
		try {
			await navigator.clipboard.writeText(ch.copy)
			setCopied(ch.key)
			window.setTimeout(() => setCopied(c => (c === ch.key ? null : c)), COPIED_MS)
		} catch {
			// буфер недоступен — ничего страшного, ссылка всё равно работает
		}
	}

	return (
		<div className='contactsPage'>
			<PageHead
				label={t.label}
				title={t.title}
				lead={formVisible ? t.leadWithForm : t.leadNoForm}
				aside={<Status t={t} />}
			/>

			<section className='section' id='channels'>
				<div className='container contactsPage__grid'>
					<div className='contactsPage__channels'>
						<SectionHead label={t.channelsLabel} title={t.channels} />
						<Reveal as='ul' className='contactsPage__list'>
							{channels(t).map(ch => {
								const external = ch.href.startsWith('http')
								const isCopied = copied === ch.key
								return (
									<li key={ch.key} className='contactsPage__channel'>
										<a
											className='contactsPage__link'
											href={ch.href}
											target={external ? '_blank' : undefined}
											rel={external ? 'noopener noreferrer' : undefined}
										>
											<span className='contactsPage__label'>{ch.label}</span>
											<span className='contactsPage__value'>{ch.value}</span>
											<span className='contactsPage__hint'>{ch.hint}</span>
										</a>
										{ch.copy && (
											<button
												type='button'
												className={`contactsPage__copy${isCopied ? ' is-copied' : ''}`}
												onClick={() => copy(ch)}
												aria-label={isCopied ? t.copied(ch.label) : t.copy(ch.label)}
											>
												{isCopied ? (
													<svg viewBox='0 0 24 24' aria-hidden='true'>
														<path
															d='M5 12.5l4.5 4.5L19 7.5'
															fill='none'
															stroke='currentColor'
															strokeWidth='2'
															strokeLinecap='round'
															strokeLinejoin='round'
														/>
													</svg>
												) : (
													<svg viewBox='0 0 24 24' aria-hidden='true'>
														<rect x='9' y='9' width='11' height='11' rx='2' fill='none' stroke='currentColor' strokeWidth='1.8' />
														<path
															d='M15 9V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v7a2 2 0 0 0 2 2h3'
															fill='none'
															stroke='currentColor'
															strokeWidth='1.8'
															strokeLinecap='round'
														/>
													</svg>
												)}
											</button>
										)}
									</li>
								)
							})}
						</Reveal>
						<CodeLink label={t.code} />
					</div>

					<Reveal className='contactsPage__panel' delay={0.08}>
						<SectionHead label={t.formLabel} title={{ text: FORM_COPY.title }} lead={FORM_COPY.lead} className='contactsPage__panelHead' />
						<LeadForm />
					</Reveal>
				</div>
			</section>

			<section className='section' id='faq'>
				<div className='container contactsPage__faq'>
					<SectionHead label={t.faqLabel} title={t.faq} action={{ label: t.moreFaq, to: '/services#faq' }} />
					<Reveal>
						<DimAccordion idPrefix='contacts-faq' items={faq} multiple />
					</Reveal>
				</div>
			</section>
		</div>
	)
}

/**
 * Английская версия (docs/en-version-plan.md §4, §8): формы, телефона, MAX и вопросов нет (вопросы русской страницы —
 * про ИП, созвон и цены офферов; убраны до решения о договоре с зарубежными — владелец 14.12.2026). Слева — заголовок
 * каналов и что прислать, языки и GitHub; справа, на месте формы, — прямые контакты (почта, Telegram, WhatsApp,
 * LinkedIn). На ≤992 список идёт сразу после заголовка (области сетки, ContactsPage.scss). Запроса готовности формы
 * (/api/contact/health) здесь нет
 */
function DirectContactsPage({ direct }: { direct: DirectContacts }) {
	const { ui, meta, home } = useI18n()
	const t = ui.contacts
	const languages = home.format?.languages
	useDocumentMeta(meta.contacts)

	return (
		<div className='contactsPage'>
			<PageHead label={t.label} title={t.title} lead={t.leadNoForm} aside={<Status t={t} />} />

			<section className='section' id='channels'>
				<div className='container contactsPage__direct'>
					<SectionHead className='contactsPage__directHead' label={t.channelsLabel} title={t.channels} lead={direct.lead} />
					<Reveal className='contactsPage__directList' delay={0.08}>
						<DirectContactsList contacts={direct} />
					</Reveal>
					{languages && (
						<Reveal className='contactsPage__languages'>
							<LanguageList items={languages} />
						</Reveal>
					)}
					<CodeLink label={t.code} className='contactsPage__directCode' />
				</div>
			</section>
		</div>
	)
}
