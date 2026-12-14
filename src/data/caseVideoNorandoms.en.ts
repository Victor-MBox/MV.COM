import type { NorandomsVideoText } from './caseVideoNorandoms'

/**
 * Видео-рассказ NoRandoms по-английски — пара COPY из caseVideoNorandoms.ts: те же главы, маркеры по порядку и стек.
 * Тайминги, счётчики и ролик — из русских данных (caseVideo.ts: withVideoText). Ролик — интерфейс на русском, подпись
 * для диктора об этом говорит. Факты — те же, что в русском кейсе, без усилений; чисел в главах нет (они в счётчиках)
 */
// TODO (владелец): заголовки и тексты глав — перевод черновиков русской версии, вычитать вместе с ними
export const NORANDOMS_VIDEO_EN: NorandomsVideoText = {
	label:
		'Video: the NoRandoms interface, in Russian — profile, teammate matching, compatibility, parties, messages, notifications, the lounge, groups, moderation and pages for search',
	chapters: {
		intro: {
			label: 'about',
			title: 'NoRandoms — teammate and party finder',
			text: [
				'My own product: I designed and built it alone, from the idea and interface to the servers and promotion. Players find teammates who match how they play, form a party with chat and voice, and stop wasting evenings on random people.',
			],
			stack: ['Laravel 12', 'React 19 + TypeScript', 'Filament', 'Laravel Reverb', 'Jitsi', 'Telegram Bot API', 'Web Push / FCM'],
		},
		profile: {
			label: 'profile',
			title: 'A profile instead of random search',
			text: [
				'After sign-up comes a short onboarding: games, Steam, an avatar and a couple of lines about yourself. Then a preferences profile, which drives all of the matching.',
			],
			markers: [
				'Games are picked from the catalog, and each one has its own page',
				'Steam pulls in the library and playtime — nothing to type in',
				'Mic, style, toxicity, attitude to mistakes — compatibility settings',
				'An empty field means “doesn’t matter,” not “doesn’t fit”',
			],
		},
		teammates: {
			label: 'matching',
			title: 'Teammate matching',
			text: [
				'The feed shows people who play the same games and look for the same things. Players who are online come first, and the Steam status shows right away who is in a game now.',
			],
			markers: [
				'The card shows the Steam status: “In game: Counter-Strike 2”',
				'Filters come from the profile; adjust them in one panel',
				'On hover — a summary: age, time zone, compatibility, shared games',
			],
		},
		compat: {
			label: 'compatibility',
			title: 'Compatibility you can check',
			text: [
				'The score is calculated on the server and broken down into reasons: which games you share, what you both played in the last two weeks, where your expectations of a teammate match and where they conflict.',
			],
			markers: [
				'A weak match is shown honestly, not stretched',
				'The basis is the overlap of Steam libraries',
				'The profile and a recent shared game refine the score; conflicts lower it',
			],
		},
		party: {
			label: 'party',
			title: 'Parties: members, chat and voice',
			text: [
				'A room for a specific game: create one in a minute, join in one click. Members and chat update for everyone without a page reload.',
			],
			markers: [
				'Joining updates the member list for everyone — over WebSocket (Laravel Reverb)',
				'Voice runs on self-hosted Jitsi, in the browser, with a personal token',
				'No WebSocket? The interface falls back to polling the server',
			],
		},
		dm: {
			label: 'messages',
			title: 'Direct messages',
			text: [
				'Players can agree on a time without leaving the site: a typing indicator, delivery and read receipts, unread counters.',
			],
			markers: [
				'“Typing…” shows even in the chat list',
				'Unread messages show as a badge in the list and in the header',
				'If they’re not on the site, they get the option to reply from Telegram',
			],
		},
		notify: {
			label: 'notifications',
			title: 'One event — five channels',
			text: [
				'A party invite goes where it will be seen: the notification center, a browser push, Telegram, email and the mobile app. A delivery policy decides which channels to use.',
			],
			markers: [
				'Browser push — via Web Push',
				'A Telegram bot with an “Open party” button',
				'Email goes out only if the person isn’t on the site',
				'Mobile app push — via FCM (the app is getting ready for release)',
			],
		},
		lounge: {
			label: 'lounge',
			title: 'The lounge',
			text: [
				'A chat for the whole site. Avatars of everyone online float around the room, and a party can be posted right into the chat as a card that’s looking for players.',
			],
			markers: [
				'The avatars in the scene are everyone on the site right now',
				'A party in the chat is a card with its members and a button',
				'Anti-spam: a pause between messages and protection from repeats',
				'The mini chat opens from any page',
			],
		},
		groups: {
			label: 'groups',
			title: 'Groups',
			text: [
				'Communities with subscriptions. Group owners get their own panel: posts in an editor, covers, pinned posts, moderation of comments and members.',
			],
			markers: [
				'Publishing takes one click in the owner’s panel',
				'Subscribers are notified on the channels they chose',
				'Long posts get their own typography for reading',
			],
		},
		moderation: {
			label: 'moderation',
			title: 'Moderation without manual routine',
			text: [
				'Profanity is masked before the other person sees the message. The offender gets a strike automatically, and moderators have restrictions and the word list at hand.',
			],
			markers: [
				'Masking happens on the server: the message is stored already clean',
				'Time-limited restrictions — for example, a one-day mute',
				'The admin updates the word list without a release',
			],
		},
		seo: {
			label: 'seo',
			title: 'SEO instead of an ad budget',
			text: [
				'Every game and play style gets a page built from catalog data and live activity: who plays, which parties are open, answers to common questions. Internal links and sitemaps update on their own.',
			],
			countersNote: 'Data as of October 2026',
		},
		outro: {
			label: 'result',
			title: 'In production since February 2026',
			text: ['The service is open to players, and I keep developing it.'],
		},
	},
}
