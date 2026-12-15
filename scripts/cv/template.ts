import type { CvContent } from '../../src/data/cv'

/**
 * HTML английского CV для печати в PDF (scripts/cv/build.ts). Две страницы A4 заданы явно (`.sheet`): первая — шапка,
 * summary и проекты, вторая — опыт, технологии, языки и образование, как в русском резюме. Поэтому разрывы страниц
 * предсказуемы — висячих заголовков нет, а если текст не влезает в страницу, сборка останавливается (`.sheet__body`
 * переполнен), а не переносит хвост на третью.
 *
 * Стиль русского PDF и светлой темы сайта: монограмма «VM.», метка «// CV», нумерованные разделы, один коралловый акцент
 * (#e63e1f, мелкий текст — #c9341a), белый фон. Шрифты сайта — Geologica (заголовки, 500), Golos Text (текст),
 * JetBrains Mono (метки, адреса, стек); их @font-face передаёт сборка (`fontCss`, статические начертания Google Fonts —
 * так Chrome встраивает их в PDF как TrueType, а не Type3). Стрелок (↗) нет: в наборах Google Fonts этих шрифтов их нет,
 * и Chrome подставил бы системный шрифт
 */

const esc = (s: string) =>
	s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;')

const num = (i: number) => String(i + 1).padStart(2, '0')

/** Монограмма «VM.» — те же контуры, что в components/logo/Logo.tsx и public/logo*.svg */
const LOGO = `<svg class="logo" viewBox="0 0 267 100" aria-hidden="true"><path d="M0 0L30 0L56 59.09L82 0L140 0L166 59.09L192 0L228 0L228 100L201 100L201 47.73L178 100L154 100L131 47.73L131 100L104 100L104 18.18L68 100L44 100Z"/><circle class="logo__dot" cx="251" cy="84" r="16"/></svg>`

const CSS = `
@page { size: A4; margin: 0; }
* { box-sizing: border-box; }
html { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
body {
	margin: 0;
	background: #fff;
	color: rgba(22, 22, 22, 0.86);
	font: 400 9.5pt/1.45 'Golos Text', sans-serif;
	-webkit-font-smoothing: antialiased;
}
h1, h2, h3, p, ul, ol { margin: 0; padding: 0; }
ul, ol { list-style: none; }
a { color: inherit; text-decoration: none; }
p, li { text-wrap: pretty; }

.sheet {
	position: relative;
	width: 210mm;
	height: 297mm;
	padding: 14mm 17mm 0;
	overflow: hidden;
	break-after: page;
}
.sheet:last-child { break-after: auto; }
/* Место под текст: подвал занимает низ страницы. Переполнение ловит сборка */
.sheet__body { height: calc(297mm - 14mm - 19mm); overflow: hidden; }

.logo { display: block; height: 4.6mm; width: auto; overflow: visible; fill: #161616; }
.logo__dot { fill: #e63e1f; }
.top { display: flex; align-items: center; gap: 5mm; }
.label {
	font: 500 7pt/1 'JetBrains Mono', monospace;
	letter-spacing: 0.06em;
	text-transform: uppercase;
	color: #6f6f6f;
}

.name {
	margin-top: 8mm;
	font: 500 29pt/1.05 'Geologica', sans-serif;
	letter-spacing: -0.02em;
	color: #161616;
}
.role { margin-top: 2.6mm; font: 500 13pt/1.2 'Geologica', sans-serif; color: #161616; }
.stack { margin-top: 1mm; font-size: 10.5pt; color: #6f6f6f; }

.contacts {
	display: flex;
	flex-wrap: wrap;
	gap: 2.2mm 9mm;
	margin-top: 5mm;
}
.contacts li { display: flex; flex-direction: column; gap: 0.6mm; }
.contacts a { font-size: 9pt; color: #161616; white-space: nowrap; }
.format { margin-top: 4.5mm; font-size: 9pt; color: #6f6f6f; }

.rule { position: relative; margin-top: 5mm; height: 1px; background: rgba(0, 0, 0, 0.1); }
.rule::before { content: ''; position: absolute; left: 0; bottom: 0; width: 12mm; height: 0.7mm; background: #e63e1f; }

.summary { margin-top: 5mm; font-size: 10.5pt; line-height: 1.5; color: #161616; }

.section { margin-top: 6.5mm; }
.h2 {
	display: flex;
	align-items: center;
	gap: 3.5mm;
	font: 500 15pt/1.1 'Geologica', sans-serif;
	color: #161616;
}
.h2::after { content: ''; flex: 1; height: 1px; background: rgba(0, 0, 0, 0.1); }
.h2__num {
	display: inline-grid;
	place-items: center;
	width: 6.5mm;
	height: 6.5mm;
	border-radius: 1mm;
	background: rgba(230, 62, 31, 0.1);
	font: 500 7.5pt/1 'JetBrains Mono', monospace;
	color: #c9341a;
}

.items { margin-top: 2mm; }
.item {
	display: grid;
	grid-template-columns: 9.5mm 1fr;
	padding: 3.1mm 0;
	border-bottom: 1px solid rgba(0, 0, 0, 0.1);
}
.item:last-child { border-bottom: 0; padding-bottom: 0; }
.item__num { padding-top: 0.9mm; font: 400 7.5pt/1 'JetBrains Mono', monospace; color: #6f6f6f; }
.item__head { display: flex; align-items: baseline; justify-content: space-between; gap: 4mm; }
/* Строка заголовка не переносится: не влезла — сборка остановится (проверка ширины в build.ts) */
.item__title { font: 500 11.5pt/1.25 'Geologica', sans-serif; color: #161616; white-space: nowrap; }
.item__kind { font: 400 8.5pt/1.25 'Golos Text', sans-serif; color: #6f6f6f; }
.item__side { flex: none; font: 400 6.8pt/1.2 'JetBrains Mono', monospace; color: #6f6f6f; white-space: nowrap; }
.item__text { margin-top: 1.2mm; }
.item__role { margin-top: 0.8mm; font-size: 9pt; color: #6f6f6f; }
.item__role b { font-weight: 500; color: #161616; }
.facts { display: flex; flex-wrap: wrap; gap: 0.6mm 5mm; margin-top: 1.4mm; font-size: 9pt; }
.facts b { font: 500 9.5pt/1.3 'Geologica', sans-serif; color: #161616; }
.tags { margin-top: 1.4mm; font: 400 7pt/1.45 'JetBrains Mono', monospace; color: #6f6f6f; }
/* Перенос — только между технологиями: «Telegram Bot API» не рвётся */
.tags span { white-space: nowrap; }

.job__role { margin-top: 0.3mm; font-size: 9pt; color: #6f6f6f; }
.bullets { margin-top: 1.6mm; display: grid; gap: 0.9mm; }
/* Маркер — ячейка сетки, а не position: absolute: позиционированные элементы Chrome рисует после остального текста
   страницы, и в PDF пункты опыта оказались бы в конце потока — парсеры резюме читают текст в этом порядке */
.bullets li { display: grid; grid-template-columns: 4mm 1fr; }
.bullets li::before {
	content: '';
	width: 1.2mm;
	height: 1.2mm;
	margin: 0.62em 0 0 0.4mm;
	background: #e63e1f;
}

.groups { display: grid; grid-template-columns: 1fr 1fr; gap: 4.5mm 8mm; margin-top: 4.5mm; padding-left: 9.5mm; }
.group__items { margin-top: 1.2mm; color: #161616; }

.rows { margin-top: 4.5mm; padding-left: 9.5mm; display: grid; gap: 2.4mm; }
.row { display: grid; grid-template-columns: 34mm 1fr; gap: 4mm; align-items: baseline; }
.row__label { font: 500 9.5pt/1.3 'Geologica', sans-serif; color: #161616; }

.edu { margin-top: 7mm; padding: 4.5mm 0 0 9.5mm; border-top: 1px solid rgba(0, 0, 0, 0.1); }
.edu p { margin-top: 1.2mm; color: #161616; }

.foot {
	position: absolute;
	left: 17mm;
	right: 17mm;
	bottom: 9mm;
	display: grid;
	grid-template-columns: 1fr auto 1fr;
	align-items: center;
	padding-top: 3.5mm;
	border-top: 1px solid rgba(0, 0, 0, 0.1);
}
.foot__brand { display: flex; align-items: center; gap: 3.5mm; }
.foot .logo { height: 3.2mm; }
.foot__page { justify-self: end; }
`

function header(cv: CvContent) {
	return `
		<header class="top">${LOGO}<span class="label">// ${esc(cv.labels.cv)}</span></header>
		<h1 class="name">${esc(cv.name)}</h1>
		<p class="role">${esc(cv.role)}</p>
		<p class="stack">${esc(cv.stack)}</p>
		<ul class="contacts">
			${cv.contacts.map(c => `<li><span class="label">${esc(c.label)}</span><a href="${esc(c.href)}">${esc(c.text)}</a></li>`).join('')}
		</ul>
		<p class="format">${esc(cv.format)}</p>
		<div class="rule" aria-hidden="true"></div>
		<p class="summary">${esc(cv.summary)}</p>`
}

const sectionHead = (n: number, title: string) => `<h2 class="h2"><span class="h2__num">${num(n)}</span>${esc(title)}</h2>`

function projects(cv: CvContent) {
	const items = cv.projects.map(
		(p, i) => `
		<li class="item">
			<span class="item__num">${num(i)}</span>
			<div>
				<div class="item__head">
					<h3 class="item__title">${esc(p.title)} <span class="item__kind">· ${esc(p.kind)}</span></h3>
					<a class="item__side" href="${esc(p.href)}">${esc(p.linkText)}</a>
				</div>
				<p class="item__text">${esc(p.line)}</p>
				<p class="item__role"><b>${esc(cv.labels.role)}:</b> ${esc(p.role)}</p>
				<p class="facts">${p.facts.map(f => `<span><b>${esc(f.value)}</b> ${esc(f.label)}</span>`).join('')}</p>
				<p class="tags">${p.stack.map(t => `<span>${esc(t)}</span>`).join(' / ')}</p>
			</div>
		</li>`
	)
	return `<section class="section">${sectionHead(0, cv.labels.projects)}<ol class="items">${items.join('')}</ol></section>`
}

function experience(cv: CvContent) {
	const items = cv.experience.map(
		(e, i) => `
		<li class="item">
			<span class="item__num">${num(i)}</span>
			<div>
				<div class="item__head">
					<h3 class="item__title">${esc(e.company)}</h3>
					<span class="item__side">${esc(e.period)}</span>
				</div>
				<p class="job__role">${esc(e.role)}</p>
				<ul class="bullets">${e.details.map(d => `<li>${esc(d)}</li>`).join('')}</ul>
			</div>
		</li>`
	)
	return `<section class="section">${sectionHead(1, cv.labels.experience)}<ol class="items">${items.join('')}</ol></section>`
}

function technologies(cv: CvContent) {
	const groups = cv.stackGroups.map(
		g => `<div class="group"><h3 class="label">${esc(g.title)}</h3><p class="group__items">${g.items.map(esc).join(', ')}</p></div>`
	)
	return `<section class="section">${sectionHead(2, cv.labels.stack)}<div class="groups">${groups.join('')}</div></section>`
}

function languages(cv: CvContent) {
	const rows = [...cv.languages.map(l => ({ label: l.label, text: l.value })), { label: cv.async.title, text: cv.async.text }]
	return `<section class="section">${sectionHead(3, cv.labels.languages)}<div class="rows">${rows
		.map(r => `<div class="row"><span class="row__label">${esc(r.label)}</span><span>${esc(r.text)}</span></div>`)
		.join('')}</div></section>
	<div class="edu"><h3 class="label">${esc(cv.labels.education)}</h3><p>${esc(cv.education)}</p></div>`
}

function footer(cv: CvContent, month: string, page: number, total: number) {
	return `<footer class="foot label">
		<span class="foot__brand">${LOGO}${esc(cv.name)}</span>
		<span>${esc(month)}</span>
		<span class="foot__page">${page} / ${total}</span>
	</footer>`
}

/**
 * Документ CV: `month` — месяц сборки в подвале («December 2026»), `fontCss` — @font-face шрифтов сайта (в тестах можно
 * не передавать)
 */
export function cvHtml(cv: CvContent, { month, fontCss = '' }: { month: string; fontCss?: string }) {
	const sheets = [
		{ top: '', body: header(cv) + projects(cv) },
		{ top: `<header class="top">${LOGO}<span class="label">// ${esc(cv.labels.page2)}</span></header>`, body: experience(cv) + technologies(cv) + languages(cv) },
	]
	return `<!DOCTYPE html>
<html lang="${cv.meta.lang}">
<head>
<meta charset="utf-8">
<title>${esc(cv.meta.title)}</title>
<meta name="author" content="${esc(cv.meta.author)}">
<meta name="description" content="${esc(cv.meta.subject)}">
<style>${fontCss}</style>
<style>${CSS}</style>
</head>
<body>
${sheets
	.map(
		(s, i) => `<div class="sheet">
	<div class="sheet__body">${s.top}${s.body}</div>
	${footer(cv, month, i + 1, sheets.length)}
</div>`
	)
	.join('\n')}
</body>
</html>
`
}
