import { NBSP } from '../../stat/formatStat'
import thumb from '../../../resources/abr/cover/thumb.webp'

/**
 * Элементы лендинга «АБР Право» (abr-pravo.ru) для обложки кейса. Разметка и классы — из `site/index.html` проекта
 * (`~/Desktop/Работа/АБР Право/site`, только чтение): логотип — шапка, карточка «Сколько стоит» — `.hero3__quick`
 * первого экрана, кнопки — `.hero__actions`, «Заявка отправлена» — `.success` формы записи, кнопка MAX — `.maxfab`.
 * Иконки — символы спрайта сайта (`#i-arrow`, `#i-play`, `#i-check`) прямо в разметке. Стили — `abr/cover.scss`.
 * Миниатюра кнопки видео — `assets/video/thumb.webp` сайта как есть (132 px, 3 КБ).
 * Отличия от сайта только там, где нужен валидный HTML внутри ссылки-карточки: `<button>`, `<a>`, `<h2>`, `<h4>` →
 * `<span>`, список цен `<ul>/<li>` → `<span>`. Тексты — как на сайте, неразрывные пробелы — тоже
 */

const ICON = {
	arrow: <path d='M5 12h14M13 6l6 6-6 6' />,
	play: <path d='M8 5.2v13.6a1 1 0 0 0 1.5.86l11-6.8a1 1 0 0 0 0-1.72l-11-6.8A1 1 0 0 0 8 5.2Z' />,
	check: <path d='M5 12.5 9.5 17 19 7.5' />,
}

function Icon({ name, className = 'icon' }: { name: keyof typeof ICON; className?: string }) {
	return (
		<svg className={className} viewBox='0 0 24 24' aria-hidden='true'>
			{ICON[name]}
		</svg>
	)
}

/** Логотип из шапки: зелёный квадрат и «АБР Право» */
export function AbrLogo() {
	return (
		<span className='logo'>
			<span className='logo__mark' />
			<span className='logo__text'>АБР Право</span>
		</span>
	)
}

/** Пары «услуга — цена для физлиц» из карточки первого экрана; переключатель стоит на «Физлицам» */
const PRICES = [
	['Консультация', `от${NBSP}500${NBSP}₽`],
	['Анализ договора', `от${NBSP}3${NBSP}000${NBSP}₽`],
	['Исковое заявление', `от${NBSP}3${NBSP}000${NBSP}₽`],
	[`Ведение дела в${NBSP}суде`, `от${NBSP}30${NBSP}000${NBSP}₽`],
] as const

/** Карточка «Сколько стоит» первого экрана: переключатель «Физлицам / Бизнесу», четыре цены и «Весь прайс» */
export function AbrPrice() {
	return (
		<span className='hero3__quick'>
			<span className='price-head'>
				<span className='price-head__title'>Сколько стоит</span>
				<span className='seg'>
					<span className='seg__thumb' />
					<span className='seg__btn is-on'>Физлицам</span>
					<span className='seg__btn'>Бизнесу</span>
				</span>
			</span>
			<span className='prows'>
				{PRICES.map(([name, price]) => (
					<span className='prow' key={name}>
						<span>{name}</span>
						<span className='price'>{price}</span>
					</span>
				))}
			</span>
			<span className='more-link'>
				Весь прайс <Icon name='arrow' />
			</span>
		</span>
	)
}

/** Кнопка промо-ролика первого экрана: миниатюра с «плей» и подпись «О нас за 47 секунд» */
export function AbrVideo() {
	return (
		<span className='btn btn--ghost vbtn'>
			<span className='vbtn__thumb'>
				<img src={thumb} width={44} height={44} alt='' draggable={false} />
				<span className='vbtn__play'>
					<Icon name='play' />
				</span>
			</span>
			<span className='vbtn__text'>
				<span className='vbtn__title'>О{NBSP}нас за{NBSP}47{NBSP}секунд</span>
				<span className='vbtn__meta'>Смотреть видео</span>
			</span>
		</span>
	)
}

/** Главная кнопка первого экрана */
export function AbrCta() {
	return (
		<span className='btn btn--primary'>
			Записаться на консультацию
			<Icon name='arrow' className='icon arrow' />
		</span>
	)
}

/** Ответ формы записи после отправки — в белой карточке формы */
export function AbrSent() {
	return (
		<span className='form-card'>
			<span className='success'>
				<span className='success__icon'>
					<Icon name='check' />
				</span>
				<span className='success__title'>Заявка отправлена</span>
				<span className='success__text'>Перезвоним, чтобы договориться о{NBSP}времени консультации.</span>
			</span>
		</span>
	)
}

/** Плавающая кнопка мессенджера MAX: подпись и круглая кнопка с градиентом */
export function AbrMax() {
	return (
		<span className='maxfab'>
			<span className='maxfab__label'>Написать в{NBSP}MAX</span>
			<span className='maxfab__btn'>
				<svg viewBox='0 0 100 100' width='30' height='30' aria-hidden='true' focusable='false'>
					<path
						fill='#fff'
						fillRule='evenodd'
						d='M50.7571 0.261719C78.2929 0.261719 99.8857 22.5974 99.8857 50.1474C99.8857 77.6974 77.6071 99.4903 51.0214 99.4903C41.5857 99.4903 37.0143 98.1617 29.65 92.9474C29.1429 92.5903 28.45 92.6831 28.0214 93.1403C22.3571 99.1831 7.85 103.426 7.18571 95.176C7.18571 80.7903 0 71.4474 0 49.876C0 21.5546 23.2214 0.261719 50.7571 0.261719ZM51.5286 24.8117C38.4643 24.126 28.2643 33.1974 26.0143 47.3831C24.15 59.1332 27.45 73.4546 30.2786 74.176C31.4786 74.4832 34.3571 72.276 36.4571 70.2974C36.85 69.926 37.45 69.8617 37.9071 70.1474C41.1786 72.1474 44.8786 73.6474 48.9571 73.8617C62.3714 74.5617 74.2571 64.0617 74.9643 50.6474C75.6643 37.2331 64.9429 25.5046 51.5286 24.8046V24.8117Z'
					/>
				</svg>
			</span>
		</span>
	)
}
