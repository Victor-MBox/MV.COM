import { NBSP } from '../../stat/formatStat'
import logo from '../../../resources/xhuman/cover/logo_x.svg'
import cursorMarketer from '../../../resources/xhuman/cover/cursor-1.svg'
import cursorManager from '../../../resources/xhuman/cover/cursor-2.svg'

/**
 * Элементы промо-сайта xHuman (xhuman.ru) для обложки кейса (01.12.2026). Папки проекта нет: разметка и классы сняты
 * с живого сайта (`portfolio-scroll/scripts/cover-markup.mjs`), стили — из его `dist/style.css` (`abr/cover.scss` по
 * тому же принципу). Логотип и курсоры с подписями — картинки сайта как есть (векторные SVG, текст в контурах):
 * `logo_x.svg`, `FullWidthTitle/cursor-1.svg`, `cursor-2.svg`. Тексты — как на сайте.
 * Отличия от сайта только там, где нужен валидный HTML внутри ссылки-карточки: `<a>` кнопки, `<h3>`–`<h5>` → `<span>`.
 * Карточку кейса взял без логотипа клиента (на сайте над метками — логотип школы): чужие знаки на обложку не выносим
 */

/** Предупреждающий значок карточки-проблемы — контуры с сайта как есть; цвет на сайте жёлтый (#F4BF4F) или красный (#FF6B6B) */
const WARNING_OUTER =
	'M9.43502 3.34133C9.70243 2.90049 10.0789 2.53601 10.5282 2.28306C10.9775 2.0301 11.4844 1.89722 12 1.89722C12.5156 1.89722 13.0225 2.0301 13.4718 2.28306C13.9211 2.53601 14.2976 2.90049 14.565 3.34133L14.5679 3.34608L23.0379 17.4861L23.046 17.4999C23.308 17.9535 23.4466 18.4678 23.448 18.9917C23.4495 19.5155 23.3138 20.0306 23.0544 20.4857C22.795 20.9408 22.4209 21.32 21.9694 21.5857C21.518 21.8513 21.0048 21.9941 20.481 21.9999L20.47 22L3.51903 22C2.99522 21.9942 2.48206 21.8513 2.03059 21.5857C1.57912 21.32 1.20507 20.9408 0.94567 20.4857C0.686267 20.0306 0.550547 19.5155 0.552014 18.9917C0.55348 18.4678 0.692083 17.9535 0.95403 17.4999L0.962154 17.4861L9.43502 3.34133ZM3.53002 21C3.18082 20.9961 2.83871 20.9009 2.53773 20.7238C2.23675 20.5467 1.98738 20.2939 1.81445 19.9905C1.64151 19.6871 1.55103 19.3437 1.55201 18.9945C1.55299 18.6453 1.64539 18.3024 1.82002 18L10.29 3.85996C10.4683 3.56607 10.7193 3.32308 11.0188 3.15444C11.3184 2.98581 11.6563 2.89722 12 2.89722C12.3438 2.89722 12.6817 2.98581 12.9812 3.15444C13.2807 3.32308 13.5318 3.56607 13.71 3.85996L22.18 18C22.3547 18.3024 22.4471 18.6453 22.448 18.9945C22.449 19.3437 22.3585 19.6871 22.1856 19.9905C22.0127 20.2939 21.7633 20.5467 21.4623 20.7238C21.1613 20.9009 20.8192 20.9961 20.47 21H3.53002Z'
const WARNING_INNER =
	'M10.29 3.85996L1.82002 18C1.64539 18.3024 1.55299 18.6453 1.55201 18.9945C1.55103 19.3437 1.64151 19.6871 1.81445 19.9905C1.98738 20.2939 2.23675 20.5467 2.53773 20.7238C2.83871 20.9009 3.18082 20.9961 3.53002 21H20.47C20.8192 20.9961 21.1613 20.9009 21.4623 20.7238C21.7633 20.5467 22.0127 20.2939 22.1856 19.9905C22.3585 19.6871 22.449 19.3437 22.448 18.9945C22.4471 18.6453 22.3547 18.3024 22.18 18L13.71 3.85996C13.5318 3.56607 13.2807 3.32308 12.9812 3.15444C12.6817 2.98581 12.3438 2.89722 12 2.89722C11.6563 2.89722 11.3184 2.98581 11.0188 3.15444C10.7193 3.32308 10.4683 3.56607 10.29 3.85996ZM12 7.74997C12.6904 7.74997 13.25 8.30961 13.25 8.99997V13C13.25 13.6903 12.6904 14.25 12 14.25C11.3096 14.25 10.75 13.6903 10.75 13V8.99997C10.75 8.30961 11.3096 7.74997 12 7.74997ZM12 15.9674C11.3096 15.9674 10.75 16.527 10.75 17.2174C10.75 17.9077 11.3096 18.4674 12 18.4674H12.01C12.7004 18.4674 13.26 17.9077 13.26 17.2174C13.26 16.527 12.7004 15.9674 12.01 15.9674H12Z'

function Warning({ color }: { color: string }) {
	return (
		<svg width='24' height='24' viewBox='0 0 24 24' fill='none' aria-hidden='true'>
			<path fillRule='evenodd' clipRule='evenodd' fill={color} d={WARNING_OUTER} />
			<path fillRule='evenodd' clipRule='evenodd' fill={color} d={WARNING_INNER} />
		</svg>
	)
}

/** Логотип из шапки сайта: SVG в карточке-пилюле */
export function XhLogo() {
	return (
		<span className='menu__logo card'>
			<img src={logo} alt='' width={91} height={10} draggable={false} />
		</span>
	)
}

/** Карточка-проблема из стопки уведомлений «Какие проблемы мы решаем»: значок и текст; на сайте повёрнута */
function Problem({ text, color, tilt }: { text: string; color: string; tilt: 'left' | 'right' }) {
	return (
		<span className={`card card_icon is-tilt-${tilt}`}>
			<span className='card__icon'>
				<Warning color={color} />
			</span>
			<span className='card_icon__text'>{text}</span>
		</span>
	)
}

/** Первая карточка стопки: красная, повёрнута вправо */
export function XhProblemScale() {
	return <Problem text='Не знаем, как масштабироваться' color='#FF6B6B' tilt='right' />
}

/** Вторая карточка стопки: жёлтая, повёрнута влево */
export function XhProblemLeads() {
	return <Problem text='Команда плохо отрабатывает лиды' color='#F4BF4F' tilt='left' />
}

/** Зелёная карточка кейса: метки, крупная цифра с мелким «до» и подпись */
export function XhCase() {
	return (
		<span className='cases__case cases__case_green'>
			<span className='cases__front'>
				<span className='cases__tags'>
					<span>Образование для взрослых (B2С)</span>
					<span>Продажи на аутсорсе</span>
				</span>
				<span className='cases__result'>
					<span className='cases__number'>
						<i>до</i>45 млн
					</span>
					<span className='cases__caption'>
						Кратно увеличили объем продаж за{NBSP}2{NBSP}месяца
					</span>
				</span>
			</span>
		</span>
	)
}

/** Курсор с подписью «Маркетолог» — картинка сайта */
export function XhCursorMarketer() {
	return <img src={cursorMarketer} alt='' width={150} height={74} draggable={false} />
}

/** Курсор с подписью «Менеджер» — картинка сайта */
export function XhCursorManager() {
	return <img src={cursorManager} alt='' width={94} height={40} draggable={false} />
}

/** Кнопка «Оставить заявку» со стрелкой в круге */
export function XhCta() {
	return (
		<span className='button button_accent button_arrow'>
			Оставить заявку
			<svg width='40' height='40' viewBox='0 0 40 40' fill='none' aria-hidden='true'>
				<rect width='40' height='40' rx='20' fill='#23202D' />
				<path d='M11.6 19.7673L27.9333 19.7673' stroke='white' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
				<path d='M19.7676 11.6001L27.9342 19.7668L19.7676 27.9334' stroke='white' strokeWidth='1.5' strokeLinecap='round' strokeLinejoin='round' />
			</svg>
		</span>
	)
}
