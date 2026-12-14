import type { SubService } from './catalog'

/**
 * Подуслуги английской версии — только те, что выводятся на переведённых страницах услуг (Offer.services в offers.en.ts;
 * тест сверяет, что у каждого ключа есть запись). Запись по ключу SERVICES (services.ts), выводятся название и строка.
 * Без подуслуг 1С-Битрикса и Битрикс24 (bitrix-support, bitrix-components, bitrix24-apps); amoCRM, Битрикс24 и 1С в строках
 * заменены нейтральными «CRM» и «accounting system»
 */
const list: SubService[] = [
	// Web apps & dashboards
	{ key: 'saas', title: 'Web app / SaaS', short: 'A product interface with roles, subscriptions and billing, built with React and Laravel.' },
	{ key: 'mvp', title: 'MVP for a startup', short: 'A working version of the product to test the idea with real users, not a slide deck.' },
	{ key: 'dashboard', title: 'Client portal / admin panel', short: 'An internal interface for staff or clients: tables, reports and data management.' },
	{ key: 'laravel-app', title: 'Complete Laravel web service', short: 'A full service: back end, admin panel, queues, emails and payments.' },
	{ key: 'laravel-api', title: 'Laravel REST API', short: 'A documented back end for a website, a mobile app or external partners.' },
	{ key: 'database', title: 'Database design and tuning', short: 'A data schema for a new project, or faster queries in an existing one.' },
	// Websites & landing pages
	{ key: 'corporate', title: 'Company website', short: 'A multi-page company website with an easy admin panel for editors and an SEO foundation.' },
	{ key: 'landing', title: 'Landing page / promo site', short: 'A single page for one goal: selling a product, a launch or collecting inquiries.' },
	{ key: 'wp-theme', title: 'Custom WordPress theme', short: 'A theme built from your design, no page builders: fast, easy for editors, ready for SEO.' },
	{ key: 'wp-plugin', title: 'Custom WordPress plugins', short: 'Features no ready-made plugin offers: calculators, integrations, client areas.' },
	// Interactive, animation
	{ key: 'gsap', title: 'GSAP scroll animation', short: 'Pinned sections, parallax and frame-by-frame scenes that tell the product’s story.' },
	{ key: 'micro', title: 'UI micro-interactions', short: 'Feedback on user actions: buttons, transitions, loading and form states.' },
	{ key: 'lottie', title: 'Lottie and image sequences', short: 'After Effects animation and heavy frame sequences without losing performance.' },
	{ key: 'interactive', title: 'Interactive promo pages', short: 'Special projects and long reads with animation, where every section comes alive on scroll.' },
	// Integrations
	{ key: 'crm', title: 'CRM integration', short: 'Inquiries, calls and orders from your website reach the CRM with UTM tags and without duplicates.' },
	{ key: 'api', title: 'API integrations', short: 'Payments, shipping, maps, SMS, email services and any other external API.' },
	{ key: 'complex', title: 'Complex integrations and sync', short: 'Two-way exchange between several systems: website, CRM, accounting, warehouse, marketplaces.' },
	{ key: 'automation', title: 'Automation and scraping', short: 'Data collection, recurring reports and automated actions instead of manual routine.' },
	{ key: 'bots', title: 'Telegram bots', short: 'Bots for inquiries, notifications, bookings and internal processes, connected to your website and CRM.' },
	// Support
	{ key: 'support', title: 'Support and maintenance', short: 'Support plans: monitoring, backups, scheduled checks and hours for agreed tasks.' },
	{ key: 'wp-speed', title: 'WordPress speed-up', short: 'Lighthouse 90+ without a rebuild: plugin audit, caching, images, critical CSS.' },
	{ key: 'wp-migrate', title: 'Website migration', short: 'Moving to new hosting or off another CMS: content transfer and redirects from old URLs.' },
	{ key: 'wp-security', title: 'Security and updates', short: 'Cleanup after a hack, patched vulnerabilities and regular core and plugin updates.' },
	{ key: 'refactor', title: 'Legacy refactoring', short: 'I take over someone else’s project: figure it out, stabilize it and clean it up step by step.' },
	{ key: 'audit', title: 'Performance and SEO audit', short: 'Why the site is slow or poorly indexed, with a prioritized plan of fixes.' },
	{ key: 'testing', title: 'Automated tests: unit and e2e', short: 'Tests for critical flows, so updates don’t break the product.' },
	{ key: 'review', title: 'Code review and consulting', short: 'A second look at the code, architecture or spec before a project starts.' },
]

export const SERVICES_EN: Record<string, SubService> = Object.fromEntries(list.map(s => [s.key, s]))
