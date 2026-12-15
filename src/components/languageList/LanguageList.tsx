import type { WorkFormat } from '../../data/home'
import './LanguageList.scss'

type Props = {
	items: WorkFormat['languages']
	className?: string
}

/**
 * Языки и уровень владения — строками «язык | уровень» (моноширинная подпись слева, на ≤992 — над значением).
 * Только английская версия (docs/en-version-plan.md §4 «Подача»: уровень английского указан честно на главной, «Обо мне»
 * и в контактах); данные — HOME_EN.format.languages
 */
export default function LanguageList({ items, className }: Props) {
	return (
		<dl className={className ? `languageList ${className}` : 'languageList'}>
			{items.map(l => (
				<div key={l.label}>
					<dt>{l.label}</dt>
					<dd>{l.value}</dd>
				</div>
			))}
		</dl>
	)
}
