import type { GenUIBuiltinType } from './types';

export interface CatalogDocEntry {
	type: GenUIBuiltinType;
	summary: string;
	schema: string;
}

export const GENUI_CATALOG_DOCS: Record<GenUIBuiltinType, CatalogDocEntry> = {
	metric_grid: {
		type: 'metric_grid',
		summary: 'KPI summary cards with optional delta, trend direction, tone, and numeric sparkline.',
		schema: `{ "type": "metric_grid", "title": "string?", "columns": 3, "items": [{ "label": "CPU", "value": "14%", "delta": "-2%", "trend": "down", "tone": "success", "sparkline": [18, 16, 14] }] }`
	},
	data_table: {
		type: 'data_table',
		summary: 'Interactive searchable, sortable table for structured multi-row findings.',
		schema: `{ "type": "data_table", "title": "string?", "searchable": true, "columns": [{ "key": "id", "label": "ID" }, { "key": "status", "label": "Status" }], "rows": [{ "id": "PQ-1254", "status": "Fixed" }], "rowAction": "inspect_row?" }`
	},
	status_list: {
		type: 'status_list',
		summary: 'Service, health-check, or checklist rows with status pills, expandable detail, and optional action.',
		schema: `{ "type": "status_list", "title": "string?", "items": [{ "label": "caddy", "status": "Active", "tone": "success", "detail": "Port 443 healthy", "meta": "14d uptime" }] }`
	},
	tabs: {
		type: 'tabs',
		summary: 'Multi-tab sections containing Markdown content and/or nested genui blocks.',
		schema: `{ "type": "tabs", "title": "string?", "tabs": [{ "id": "overview", "label": "Overview", "badge": "3", "content": "Markdown...", "blocks": [] }] }`
	},
	callout: {
		type: 'callout',
		summary: 'Highlighted info, success, warning, or danger banner with optional follow-up actions.',
		schema: `{ "type": "callout", "tone": "warn", "title": "Attention", "body": "Markdown text...", "actions": [{ "label": "Review", "action": "prompt", "payload": { "text": "..." } }] }`
	},
	chart: {
		type: 'chart',
		summary: 'Lightweight inline SVG chart supporting bar, horizontal-bar, and line modes.',
		schema: `{ "type": "chart", "chartType": "bar|horizontal-bar|line", "title": "string?", "unit": "%?", "data": [{ "label": "Mon", "value": 42, "tone": "info" }] }`
	},
	timeline: {
		type: 'timeline',
		summary: 'Chronological list of events, stages, or execution steps.',
		schema: `{ "type": "timeline", "title": "string?", "items": [{ "time": "14:02", "title": "Check started", "detail": "Node 1", "tone": "success", "tag": "step" }] }`
	},
	key_value: {
		type: 'key_value',
		summary: 'Compact key/value metadata card with optional monospace and copy buttons.',
		schema: `{ "type": "key_value", "title": "string?", "columns": 2, "items": [{ "key": "Host", "value": "192.0.2.10", "mono": true, "copyable": true }] }`
	},
	code_block: {
		type: 'code_block',
		summary: 'Copyable code or CLI snippet with optional interactive run/apply button.',
		schema: `{ "type": "code_block", "title": "string?", "language": "bash", "code": "df -h", "runAction": { "label": "Run Command", "action": "run_command", "payload": { "command": "df -h" } } }`
	},
	action_bar: {
		type: 'action_bar',
		summary: 'Follow-up decisions or quick actions rendered as interactive buttons.',
		schema: `{ "type": "action_bar", "prompt": "Next step?", "actions": [{ "label": "Inspect Disk", "action": "prompt", "variant": "primary", "payload": { "text": "Run du -sh /var/log/*" } }] }`
	}
};

const DEFAULT_ORDER: GenUIBuiltinType[] = [
	'metric_grid',
	'data_table',
	'status_list',
	'chart',
	'tabs',
	'callout',
	'timeline',
	'key_value',
	'code_block',
	'action_bar'
];

export function buildSystemPrompt(options: {
	blocks?: GenUIBuiltinType[];
	fenceTag?: string;
	includeExamples?: boolean;
} = {}): string {
	const blocks = options.blocks && options.blocks.length > 0 ? options.blocks : DEFAULT_ORDER;
	const fence = options.fenceTag ?? 'genui';
	const includeExamples = options.includeExamples !== false;

	const lines: string[] = [
		`## Interactive Generative UI (${fence})`,
		'',
		`You can embed interactive UI components inside Markdown responses using fenced code blocks tagged \`\`\`${fence} containing strict JSON (a single block object or JSON array of blocks).`,
		'Keep narrative concise in Markdown outside the fence, and place structured metrics, comparisons, health checks, trends, or follow-up buttons inside GenUI blocks.',
		'',
		'### Available Components'
	];

	blocks.forEach((key, idx) => {
		const doc = GENUI_CATALOG_DOCS[key];
		if (!doc) return;
		lines.push(`${idx + 1}. \`${doc.type}\` — ${doc.summary}`);
		if (includeExamples) {
			lines.push(`   Schema: ${doc.schema}`);
		}
	});

	lines.push('');
	lines.push('Rules: use double-quoted JSON keys, no comments, no trailing commas, and valid tone values (`neutral`, `info`, `success`, `warn`, `danger`).');
	return lines.join('\n');
}
