import { CONTACTS, CONTACT_LINKS } from './contacts'
import type { DirectContacts } from './contacts'

/**
 * Прямые контакты английской версии — вместо формы заявки в окне «Get in touch» и в футере (формы в /en нет до
 * документов, docs/en-version-plan.md §6). Только текстовые каналы: почта, Telegram, WhatsApp (тот же номер, что
 * телефон, — решение владельца 14.12.2026), LinkedIn; без телефона и MAX (план §4, §8)
 */
export const DIRECT_EN: DirectContacts = {
	title: 'Tell me about your project',
	lead: 'Describe the task in a few lines and add a link or files if you have them.',
	channels: [
		{ key: 'email', label: 'Email', value: CONTACTS.email, href: CONTACT_LINKS.email },
		{ key: 'telegram', label: 'Telegram', value: `@${CONTACTS.telegram}`, href: CONTACT_LINKS.telegram },
		{ key: 'whatsapp', label: 'WhatsApp', value: CONTACTS.phoneLabel, href: CONTACT_LINKS.whatsapp },
		{ key: 'linkedin', label: 'LinkedIn', value: 'Victor Matsakov', href: CONTACT_LINKS.linkedin },
	],
	// Уровень английского — в блоке «How I work» главной; здесь только язык ответа, без повтора
	note: 'I reply in writing, in English or Russian.',
}
