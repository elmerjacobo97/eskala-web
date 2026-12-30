import type { Localized } from "@/shared/i18n/t";

export type Service = {
	code: string;
	/** Maps 1:1 to `contact.form.scopeOptions` index. */
	scopeIndex: number;
	title: Localized;
	pitch: Localized;
	includes: Localized;
	/** Usual delivery range, in weeks. */
	weeks: { min: number; max: number };
};

export const services: readonly Service[] = [
	{
		code: "01",
		scopeIndex: 0,
		title: {
			es: "Landing pages y sitios web",
			en: "Landing pages and websites",
		},
		pitch: {
			es: "Páginas que presentan tu negocio, captan contactos y cargan rápido en el celular.",
			en: "Pages that present your business, capture leads, and load fast on mobile.",
		},
		includes: {
			es: "Diseño para celular y computadora, WhatsApp o formulario, base para Google y tu propio dominio.",
			en: "Phone and desktop design, WhatsApp or a form, Google basics, and your own domain.",
		},
		weeks: { min: 2, max: 3 },
	},
	{
		code: "02",
		scopeIndex: 1,
		title: {
			es: "Apps móviles",
			en: "Mobile apps",
		},
		pitch: {
			es: "Una app para iOS y Android con un solo desarrollo, conectada a los datos de tu negocio.",
			en: "One app for iOS and Android, built once and connected to your business data.",
		},
		includes: {
			es: "Registro de usuarios, pagos o notificaciones si los necesitas, y ayuda para publicarla en las tiendas.",
			en: "User sign-up, payments or notifications if you need them, and help publishing it in the stores.",
		},
		weeks: { min: 5, max: 6 },
	},
	{
		code: "03",
		scopeIndex: 2,
		title: {
			es: "Sistemas a medida",
			en: "Custom systems",
		},
		pitch: {
			es: "Paneles, herramientas internas y plataformas con suscripción en lugar de hojas de cálculo.",
			en: "Panels, internal tools, and subscription platforms that replace spreadsheets and manual work.",
		},
		includes: {
			es: "Usuarios y permisos, reportes, exportación de datos y documentación para tu equipo.",
			en: "Users and permissions, reports, data export, and documentation for your team.",
		},
		weeks: { min: 4, max: 6 },
	},
	{
		code: "04",
		scopeIndex: 3,
		title: {
			es: "Pagos, conexiones y sistema interno",
			en: "Payments, integrations, and internal systems",
		},
		pitch: {
			es: "Cobros con Stripe, conexión con otros sistemas y arreglo de sistemas que ya cuesta cambiar.",
			en: "Stripe payments, connections to other systems, and fixes for systems that are hard to change.",
		},
		includes: {
			es: "Migración de datos sin pérdidas, pruebas automáticas, servidores, dominios y SSL.",
			en: "Data migration without losses, automated tests, servers, domains, and SSL.",
		},
		weeks: { min: 3, max: 4 },
	},
	{
		code: "05",
		scopeIndex: 4,
		title: {
			es: "IA en productos digitales",
			en: "AI for digital products",
		},
		pitch: {
			es: "IA en tu web, app o sistema para resolver una tarea concreta con la solución más simple.",
			en: "AI in your website, app, or system to solve one concrete task with the simplest solution.",
		},
		includes: {
			es: "Respuestas conectadas a tus datos reales, límites y revisión humana antes de acciones críticas.",
			en: "Answers connected to your real data, guardrails, and human review before critical actions.",
		},
		weeks: { min: 2, max: 3 },
	},
	{
		code: "06",
		scopeIndex: 5,
		title: {
			es: "Asesoría en agentes de IA",
			en: "AI agent consulting",
		},
		pitch: {
			es: "Sesiones 1 a 1 o para equipos con Claude Code, OpenCode o Codex, sobre proyectos reales.",
			en: "1-on-1 or team sessions with Claude Code, OpenCode, or Codex, working on real projects.",
		},
		includes: {
			es: "Agentes, servidores MCP y skills para tu repositorio, con práctica y guía para tu equipo.",
			en: "Agents, MCP servers, and skills for your repository, with practice and a guide for your team.",
		},
		weeks: { min: 1, max: 2 },
	},
];

/** The longest usual delivery: the shared scale of every duration bar. */
export const longestDeliveryWeeks = Math.max(
	...services.map((service) => service.weeks.max),
);
