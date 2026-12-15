// Контактные данные вынесены в одно место
export const CONTACTS = {
	email: 'info@matsakov-victor.com',
	telegram: 'victor_mbox',
	/** Мессенджер MAX: у профиля нет имени пользователя, только id из ссылки-приглашения */
	max: 'f9LHodD0cOJSPaGEw4P4AscMSvDJHF97G3b8emEfMcwhh3kD3ONsplnJpxw',
	/** Цифрами для ссылки tel:, для показа — phoneLabel */
	phone: '+79953940303',
	phoneLabel: '+7 995 394-03-03',
	/** WhatsApp — тот же номер, что телефон (решение владельца 14.12.2026); только в английской версии */
	whatsapp: '79953940303',
	github: 'Victor-MBox',
	/** Настоящий профиль с 22.10.2026 */
	linkedin: 'viktor-matsakov-148767268',
	instagram: 'victor.matsakov',
	// Без города и часового пояса — решение владельца от 20.10.2026 (город остаётся только в резюме)
	location: 'Работаю удалённо',
}

export const CONTACT_LINKS = {
	email: `mailto:${CONTACTS.email}`,
	telegram: `https://t.me/${CONTACTS.telegram}`,
	max: `https://max.ru/u/${CONTACTS.max}`,
	phone: `tel:${CONTACTS.phone}`,
	whatsapp: `https://wa.me/${CONTACTS.whatsapp}`,
	github: `https://github.com/${CONTACTS.github}`,
	linkedin: `https://www.linkedin.com/in/${CONTACTS.linkedin}`,
	instagram: `https://www.instagram.com/${CONTACTS.instagram}`,
}

/** Канал прямой связи в английской версии: только текстовые (план §4 «Подача»), без телефона и MAX */
export type DirectChannel = {
	key: 'email' | 'telegram' | 'whatsapp' | 'linkedin'
	label: string
	value: string
	href: string
}

/**
 * Блок прямых контактов вместо формы заявки — окно «Обсудить задачу» и футер английской версии (формы там нет до
 * документов, docs/en-version-plan.md §6). Данные — contacts.en.ts
 */
export type DirectContacts = {
	title: string
	lead: string
	channels: DirectChannel[]
	/** Строка под каналами: язык переписки и уровень английского */
	note: string
}
