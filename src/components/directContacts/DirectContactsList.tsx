import type { DirectContacts } from '../../data/contacts'
import './DirectContactsList.scss'

type Props = {
	contacts: DirectContacts
}

/**
 * Прямые контакты вместо формы заявки — окно «Get in touch» и футер английской версии (формы там нет до документов,
 * docs/en-version-plan.md §6, §8). Строки как у списка каналов на /contacts: подпись моноширинным, значение, стрелка;
 * внизу — язык переписки. Внешние ссылки — в новой вкладке, почта — в почтовой программе
 */
export default function DirectContactsList({ contacts }: Props) {
	return (
		<div className='directContacts'>
			<ul className='directContacts__list'>
				{contacts.channels.map(ch => {
					const external = ch.href.startsWith('http')
					return (
						<li key={ch.key}>
							<a
								className='directContacts__link'
								href={ch.href}
								target={external ? '_blank' : undefined}
								rel={external ? 'noopener noreferrer' : undefined}
							>
								<span className='directContacts__label'>{ch.label}</span>
								<span className='directContacts__value'>{ch.value}</span>
								<span className='directContacts__arrow' aria-hidden='true'>
									↗
								</span>
							</a>
						</li>
					)
				})}
			</ul>
			<p className='directContacts__note'>{contacts.note}</p>
		</div>
	)
}
