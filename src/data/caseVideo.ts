import type { MetricKey } from './projects'

/**
 * Видео-рассказ страницы кейса (ТЗ `docs/norandoms-scroll-video-spec.md`, 28.10.2026; обобщён для второго кейса —
 * `docs/rgs-case-page-spec.md`, 29.10.2026): общие типы и сборка из `timeline.json` ролика. Данные проектов — по файлу
 * на проект: `caseVideoNorandoms.ts`, `caseVideoRgs.ts`.
 *
 * Ролик — готовый материал владельца без текста в кадре: объяснения живут только в данных. Тайминги глав, ключевые кадры
 * и моменты (`beats`) — из `timeline.json` ролика: импорт, а не перепечатка. В данных проекта — только тексты и привязка
 * маркеров к моментам. Маркер описывает то, что в этот момент видно в кадре; его `beat` — секунда момента из
 * `timeline.json` (тест сверяет). Чисел в текстах глав нет — они в счётчиках (значения из `metrics` проекта) и в финале
 */

/** Маркер «что сейчас в кадре»: зажигается к секунде `beat` и гаснет при прокрутке назад */
export type VideoMarker = { beat: number; text: string }

/**
 * Счётчик главы со счётчиками (у NoRandoms — SEO, у «ЖК Несчастье» — финал): показатель проекта по ключу (значение
 * хранится только в `Project.metrics`) и отрезок видео в секундах, на котором он считается от нуля до значения
 */
export type VideoCounter = { metric: MetricKey; from: number; to: number }

/** Тексты главы (§7 ТЗ): метка, H2 до шести слов, абзацы до 300 знаков вместе, 2–4 маркера до 80 знаков */
export type VideoChapterCopy = {
	/** Метка `// 05 · пати` — номер подставляется по порядку */
	label: string
	title: string
	text: string[]
	markers?: VideoMarker[]
	/** Стек чипами: появляются по одному с секунды `beat` */
	stack?: { items: string[]; beat: number }
	counters?: VideoCounter[]
	/** Подпись под счётчиками */
	countersNote?: string
	/** Финал: кнопки «Открыть сайт ↗» (только при `link` проекта) и «Обсудить похожий проект» */
	final?: boolean
}

export type VideoChapter = VideoChapterCopy & {
	/** Ключ главы из `timeline.json` */
	key: string
	/** Отрезок видео в секундах */
	start: number
	end: number
	/** Кадр главы: заглушка до загрузки видео, режим без анимаций, ошибка видео */
	keyframe: string
}

export type VideoSources = {
	/** Основной файл: ключевой кадр раз в 0,5 с */
	desktop: string
	/** Облегчённый для медленной сети (2g/3g): ключевой кадр реже */
	light: string
	/** 720×900 для экранов ≤992 px и режима экономии трафика */
	mobile: string
}

/** Темп прокрутки: высота главы = длительность её отрезка × `desktop` (на ≤992 — × `mobile`) vh на секунду видео, в пределах `min`…`max` vh */
export type VideoPace = { desktop: number; mobile: number; min: number; max: number }

export type CaseVideo = {
	/** Подпись видео для диктора (role="img"): в кадре только интерфейс, смысл — в тексте глав */
	label: string
	sources: VideoSources
	/** Кадр до загрузки */
	poster: string
	/** Фон карточки видео — цвет краёв ролика: без полос на скруглении, пока кадр грузится */
	background: string
	duration: number
	fps: number
	width: number
	height: number
	/** Подбирает владелец: 18 vh/с на десктопе ≈ 17 экранов прокрутки на 90 с ролика */
	pace: VideoPace
	chapters: VideoChapter[]
}

/** `timeline.json` ролика: размер и длительность, главы с моментами `beats` (поле `screen` — описание для разработчика) */
export type VideoTimeline = {
	video: { duration: number; fps: number; size: number[] }
	chapters: { key: string; start: number; end: number; keyframe: string; beats: { t: number; screen?: string }[] }[]
}

type VideoInput = {
	timeline: VideoTimeline
	/** Тексты глав по `key` из `timeline.json` */
	copy: Record<string, VideoChapterCopy>
	sources: VideoSources
	poster: string
	/**
	 * Ключевые кадры — результат `import.meta.glob` папки `keyframes/` проекта (глоб принимает только строковый литерал,
	 * поэтому он у каждого файла данных свой); кадр главы ищется по пути из `timeline.json`
	 */
	keyframes: Record<string, string>
	label: string
	background: string
	pace: VideoPace
}

// ---------- Тексты версии сайта (английская пара, docs/en-version-plan.md §4) ----------

/**
 * Тексты главы, которые видит посетитель: метка, заголовок, абзацы, маркеры и чипы стека по порядку, подпись под
 * счётчиками. Привязка к ролику (beat маркеров и стека, отрезки счётчиков, финал) в перевод не входит — она общая
 * и берётся из данных русской версии
 */
export type VideoChapterText = {
	label: string
	title: string
	text: string[]
	/** Тексты маркеров — по порядку маркеров главы */
	markers?: string[]
	/** Чипы стека — по порядку */
	stack?: string[]
	countersNote?: string
}

/** Тексты видео-рассказа: подпись для диктора и главы по `key` */
export type CaseVideoText = { label: string; chapters: Record<string, VideoChapterText> }

/**
 * Тексты главы `C` для перевода: поле, которое есть у главы русской версии (маркеры, стек, подпись счётчиков), обязательно
 * и в переводе, лишнего — нет. Так TypeScript ловит непереведённую главу и забытые маркеры (их число сверяет тест)
 */
type ChapterTextOf<C> = { label: string; title: string; text: string[] } & (C extends { markers: readonly unknown[] }
	? { markers: string[] }
	: unknown) &
	(C extends { stack: object } ? { stack: string[] } : unknown) &
	(C extends { countersNote: string } ? { countersNote: string } : unknown)

/** Тексты видео-рассказа для перевода по данным русской версии `T` (объект COPY файла проекта): те же главы и поля */
export type VideoTextOf<T> = { label: string; chapters: { [K in keyof T]: ChapterTextOf<T[K]> } }

/** Тексты видео-рассказа как есть — набор русской версии (i18n/ru.ts через PROJECT_COPY) */
export function videoText(video: CaseVideo): CaseVideoText {
	return {
		label: video.label,
		chapters: Object.fromEntries(
			video.chapters.map(c => [
				c.key,
				{
					label: c.label,
					title: c.title,
					text: c.text,
					...(c.markers && { markers: c.markers.map(m => m.text) }),
					...(c.stack && { stack: c.stack.items }),
					...(c.countersNote !== undefined && { countersNote: c.countersNote }),
				},
			])
		),
	}
}

/**
 * Видео-рассказ с текстами версии: ролик, кадры, тайминги маркеров и стека, счётчики и финал — прежние, тексты —
 * из `text`. Глава без перевода или маркеров больше, чем в переводе, — ошибка (данные статичны, тест i18n проверяет все)
 */
export function withVideoText(video: CaseVideo, text: CaseVideoText): CaseVideo {
	return {
		...video,
		label: text.label,
		chapters: video.chapters.map(c => {
			const t = text.chapters[c.key]
			if (!t) throw new Error(`Нет перевода главы «${c.key}»`)
			const need = (s: string | undefined, what: string) => {
				if (s === undefined) throw new Error(`Нет перевода: ${what} главы «${c.key}»`)
				return s
			}
			return {
				...c,
				label: t.label,
				title: t.title,
				text: t.text,
				markers: c.markers?.map((m, i) => ({ beat: m.beat, text: need(t.markers?.[i], `маркер ${i + 1}`) })),
				stack: c.stack && { beat: c.stack.beat, items: c.stack.items.map((_, i) => need(t.stack?.[i], `чип ${i + 1}`)) },
				countersNote: c.countersNote === undefined ? undefined : need(t.countersNote, 'подпись счётчиков'),
			}
		}),
	}
}

/** Видео-рассказ из `timeline.json` ролика: главы и их отрезки — из файла, тексты — по `key`, кадры — по пути из файла */
export function videoFromTimeline({ timeline, copy, sources, poster, keyframes, label, background, pace }: VideoInput): CaseVideo {
	const frames = Object.entries(keyframes)
	return {
		label,
		sources,
		poster,
		background,
		duration: timeline.video.duration,
		fps: timeline.video.fps,
		width: timeline.video.size[0],
		height: timeline.video.size[1],
		pace,
		chapters: timeline.chapters.map(c => {
			const text = copy[c.key]
			if (!text) throw new Error(`Нет текста главы «${c.key}» из timeline.json`)
			return {
				key: c.key,
				start: c.start,
				end: c.end,
				keyframe: frames.find(([path]) => path.endsWith(`/${c.keyframe}`))?.[1] ?? '',
				...text,
			}
		}),
	}
}
