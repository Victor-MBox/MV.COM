import type { ReactNode } from 'react'
import { NrGameCard, NrHeroActions, NrLogo, NrPlayerCard, NrVoiceBenefit } from './norandoms/elements'
import { RgsCoin, RgsConsultant, RgsFlag, RgsGift, RgsLogo, RgsPanel, RgsReplica } from './rgs/elements'
import { AbrCta, AbrLogo, AbrMax, AbrPrice, AbrSent, AbrVideo } from './abr/elements'
import { XhCase, XhCta, XhCursorManager, XhCursorMarketer, XhLogo, XhProblemLeads, XhProblemScale } from './xhuman/elements'
// Стили живого norandoms.team (собраны `node scripts/nr-product-css.mjs --cover`) и поправки под холст
import './norandoms/nr-cover.css'
import './norandoms/cover.scss'
// Десктопные стили игры «ЖК Несчастье», перенесённые вручную
import './rgs/cover.scss'
// Десктопные стили лендинга «АБР Право», перенесённые вручную
import './abr/cover.scss'
// Десктопные стили промо-сайта xHuman, перенесённые вручную
import './xhuman/cover.scss'

/** Холсты сцены 16:10 в px продукта: элементы стоят в своих настоящих размерах, холст целиком масштабируется под сцену */
export const PREVIEW_CANVAS = {
	desktop: { w: 720, h: 450 },
	phone: { w: 400, h: 250 },
} as const

/** Набор элементов обложки: живая вёрстка продукта вместо скриншотов — текст и иконки чёткие при любом масштабе */
export type PreviewKit = {
	/** Классы холста: корень стилей продукта */
	className: string
	/**
	 * Шрифты продукта — параметры Google Fonts css2 без `text=`: FloatingPreview догружает только буквы, которые есть
	 * на холсте (несколько КБ вместо полных семейств). Без семейств самого сайта (Geologica, Golos Text, JetBrains Mono —
	 * index.html): Google отдаёт усечённый набор под тем же именем, и Chrome берёт его и для текста сайта — буквы, которых
	 * нет на холсте, падают в системный шрифт (так было с подписью hero до 14.12.2026). Они и так загружены целиком
	 */
	fonts?: string
	/** Элементы по ключу `PreviewLayer.element`; все декоративные — без ссылок и действий (вся карточка — ссылка) */
	elements: Record<string, ReactNode>
}

export const PREVIEW_KITS = {
	norandoms: {
		className: 'nr-cover',
		fonts: 'family=Science+Gothic:wght@100..900&family=M+PLUS+Rounded+1c:wght@400;500;600;700;800',
		elements: {
			logo: <NrLogo />,
			benefit: <NrVoiceBenefit />,
			game: <NrGameCard />,
			player: <NrPlayerCard />,
			actions: <NrHeroActions />,
		},
	},
	// Игра «ЖК Несчастье» для Росгосстраха (ТЗ docs/rgs-case-page-spec.md §6): текст игры — Golos Text, он же шрифт текста
	// сайта — загружен целиком (index.html), отдельно не грузится
	rgs: {
		className: 'rgs-cover',
		elements: {
			flag: <RgsFlag />,
			gift: <RgsGift />,
			consultant: <RgsConsultant />,
			replica: <RgsReplica />,
			logo: <RgsLogo />,
			panel: <RgsPanel />,
			coin: <RgsCoin />,
		},
	},
	// Лендинг «АБР Право» (abr-pravo.ru): шрифт сайта — Onest
	abr: {
		className: 'abr-cover',
		fonts: 'family=Onest:wght@400;500;600;700',
		elements: {
			logo: <AbrLogo />,
			sent: <AbrSent />,
			price: <AbrPrice />,
			cta: <AbrCta />,
			video: <AbrVideo />,
			max: <AbrMax />,
		},
	},
	// Промо-сайт xHuman (xhuman.ru): заголовки и кнопки — Geologica (шрифт заголовков сайта, загружен целиком в index.html),
	// мелкий текст карточек — Manrope
	xhuman: {
		className: 'xhuman-cover',
		fonts: 'family=Manrope:wght@500;600',
		elements: {
			logo: <XhLogo />,
			case: <XhCase />,
			scale: <XhProblemScale />,
			leads: <XhProblemLeads />,
			marketer: <XhCursorMarketer />,
			manager: <XhCursorManager />,
			cta: <XhCta />,
		},
	},
} satisfies Record<string, PreviewKit>

export type PreviewKitKey = keyof typeof PREVIEW_KITS
