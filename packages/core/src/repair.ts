import type {
	ActionBarBlock,
	CalloutBlock,
	ChartBlock,
	ChartDatum,
	CodeBlock,
	DataTableBlock,
	DataTableColumn,
	GenUIActionItem,
	GenUIBlock,
	GenUITone,
	KeyValueBlock,
	MetricGridBlock,
	MetricItem,
	StatusListBlock,
	StatusListItem,
	TabsBlock,
	TabItem,
	TimelineBlock,
	TimelineItem
} from './types';

function isRecord(v: unknown): v is Record<string, unknown> {
	return v !== null && typeof v === 'object' && !Array.isArray(v);
}

function asString(v: unknown, fallback: string = ''): string {
	if (typeof v === 'string') return v;
	if (typeof v === 'number' || typeof v === 'boolean') return String(v);
	return fallback;
}

function asOptionalString(v: unknown): string | undefined {
	const s = asString(v, '').trim();
	return s.length > 0 ? s : undefined;
}

function asNumber(v: unknown): number | null {
	if (typeof v === 'number' && Number.isFinite(v)) return v;
	if (typeof v === 'string') {
		const cleaned = v.replace(/[$,\s]/g, '');
		const match = cleaned.match(/^[+-]?(?:\d+\.?\d*|\.\d+)/);
		if (!match) return null;
		const parsed = Number(match[0]);
		return Number.isFinite(parsed) ? parsed : null;
	}
	return null;
}

export function normalizeTone(v: unknown, fallback: GenUITone = 'neutral'): GenUITone {
	const raw = asString(v).toLowerCase().trim();
	if (['ok', 'healthy', 'pass', 'passed', 'good', 'green', 'success'].includes(raw)) {
		return 'success';
	}
	if (['warn', 'warning', 'degraded', 'amber', 'yellow', 'attention'].includes(raw)) {
		return 'warn';
	}
	if (['danger', 'error', 'critical', 'fail', 'failed', 'down', 'red'].includes(raw)) {
		return 'danger';
	}
	if (['info', 'active', 'running', 'blue', 'cyan'].includes(raw)) {
		return 'info';
	}
	return fallback;
}

function normalizeActionItem(raw: unknown): GenUIActionItem | null {
	if (!isRecord(raw)) return null;
	const label = asOptionalString(raw.label ?? raw.title ?? raw.text);
	const action = asOptionalString(raw.action ?? raw.name ?? raw.id) ?? (label ? 'prompt' : undefined);
	if (!label || !action) return null;

	const variantRaw = asString(raw.variant).toLowerCase().trim();
	const variant =
		variantRaw === 'primary' || variantRaw === 'danger' ? variantRaw : 'secondary';
	const payload = isRecord(raw.payload) ? raw.payload : undefined;

	return { label, action, variant, payload };
}

/**
 * Strips trailing commas outside string literals so slightly malformed LLM JSON parses cleanly.
 */
function stripTrailingCommas(json: string): string {
	let out = '';
	let inString = false;
	let escaped = false;

	for (let i = 0; i < json.length; i++) {
		const ch = json[i];
		if (inString) {
			out += ch;
			if (escaped) {
				escaped = false;
			} else if (ch === '\\') {
				escaped = true;
			} else if (ch === '"') {
				inString = false;
			}
			continue;
		}

		if (ch === '"') {
			inString = true;
			out += ch;
			continue;
		}

		if (ch === ',') {
			let j = i + 1;
			while (j < json.length && /\s/.test(json[j])) j++;
			if (json[j] === '}' || json[j] === ']') {
				continue;
			}
		}

		out += ch;
	}
	return out;
}

export function tryParseJsonWithRepair(
	raw: string
): { ok: true; value: unknown } | { ok: false; error: string } {
	const trimmed = raw
		.trim()
		.replace(/^```(?:genui|json:genui|json)?\s*/i, '')
		.replace(/\s*```\s*$/, '')
		.trim();

	if (!trimmed) {
		return { ok: false, error: 'Empty block' };
	}

	try {
		return { ok: true, value: JSON.parse(trimmed) };
	} catch {
		// Retry after stripping trailing commas
		const repaired = stripTrailingCommas(trimmed);
		try {
			return { ok: true, value: JSON.parse(repaired) };
		} catch (err) {
			return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON' };
		}
	}
}

const TYPE_ALIASES: Record<string, string> = {
	metric_grid: 'metric_grid',
	kpi_grid: 'metric_grid',
	kpis: 'metric_grid',
	metrics: 'metric_grid',
	stat_grid: 'metric_grid',
	data_table: 'data_table',
	table: 'data_table',
	status_list: 'status_list',
	status: 'status_list',
	checks: 'status_list',
	tabs: 'tabs',
	callout: 'callout',
	alert: 'callout',
	banner: 'callout',
	note: 'callout',
	chart: 'chart',
	bar_chart: 'chart',
	horizontal_bar: 'chart',
	horizontal_bar_chart: 'chart',
	line_chart: 'chart',
	timeline: 'timeline',
	events: 'timeline',
	key_value: 'key_value',
	kv: 'key_value',
	specs: 'key_value',
	code_block: 'code_block',
	code: 'code_block',
	command: 'code_block',
	action_bar: 'action_bar',
	actions: 'action_bar'
};

export function repairAndValidateBlock(
	raw: unknown,
	options: { allowCustom?: boolean } = {}
): { ok: true; block: GenUIBlock } | { ok: false; reason: string } {
	if (!isRecord(raw)) {
		return { ok: false, reason: 'Block must be a JSON object.' };
	}

	const rawType = asString(raw.type).toLowerCase().trim();
	if (!rawType) {
		return { ok: false, reason: 'Missing required "type" property.' };
	}

	const normalizedType = TYPE_ALIASES[rawType] ?? rawType;

	switch (normalizedType) {
		case 'metric_grid': {
			const rawItems = Array.isArray(raw.items) ? raw.items : Array.isArray(raw.metrics) ? raw.metrics : [];
			const items: MetricItem[] = [];
			for (const entry of rawItems) {
				if (!isRecord(entry)) continue;
				const label = asOptionalString(entry.label ?? entry.title ?? entry.name);
				const value = asString(entry.value ?? entry.val ?? '', '').trim();
				if (!label || !value) continue;
				const trendRaw = asString(entry.trend).toLowerCase();
				const trend =
					trendRaw === 'up' || trendRaw === 'down' || trendRaw === 'flat' ? trendRaw : undefined;
				const sparkline = Array.isArray(entry.sparkline)
					? entry.sparkline.map(asNumber).filter((n): n is number => n !== null)
					: undefined;
				items.push({
					label,
					value,
					delta: asOptionalString(entry.delta),
					trend,
					tone: entry.tone !== undefined ? normalizeTone(entry.tone) : undefined,
					hint: asOptionalString(entry.hint ?? entry.subtitle),
					sparkline: sparkline && sparkline.length >= 2 ? sparkline : undefined
				});
			}
			if (items.length === 0) return { ok: false, reason: 'metric_grid requires at least one valid item.' };
			const cols = asNumber(raw.columns);
			const block: MetricGridBlock = {
				type: 'metric_grid',
				title: asOptionalString(raw.title),
				columns: cols !== null && cols >= 1 && cols <= 6 ? Math.round(cols) : undefined,
				items
			};
			return { ok: true, block };
		}

		case 'data_table': {
			const rows = Array.isArray(raw.rows) ? raw.rows.filter(isRecord) : [];
			let columns: DataTableColumn[] = [];
			if (Array.isArray(raw.columns)) {
				for (const col of raw.columns) {
					if (typeof col === 'string' && col.trim()) {
						columns.push({ key: col.trim(), label: col.trim(), sortable: true });
					} else if (isRecord(col)) {
						const key = asOptionalString(col.key ?? col.field ?? col.id);
						if (!key) continue;
						const alignRaw = asString(col.align).toLowerCase();
						const align =
							alignRaw === 'center' || alignRaw === 'right' ? alignRaw : 'left';
						columns.push({
							key,
							label: asOptionalString(col.label ?? col.title) ?? key,
							align,
							sortable: col.sortable !== false
						});
					}
				}
			}
			if (columns.length === 0 && rows.length > 0) {
				columns = Object.keys(rows[0]).map((key) => ({
					key,
					label: key,
					sortable: true
				}));
			}
			if (columns.length === 0) {
				return { ok: false, reason: 'data_table requires columns or non-empty rows.' };
			}
			const block: DataTableBlock = {
				type: 'data_table',
				title: asOptionalString(raw.title),
				searchable: raw.searchable !== false,
				columns,
				rows,
				rowAction: asOptionalString(raw.rowAction ?? raw.row_action)
			};
			return { ok: true, block };
		}

		case 'status_list': {
			const rawItems = Array.isArray(raw.items) ? raw.items : [];
			const items: StatusListItem[] = [];
			for (const entry of rawItems) {
				if (!isRecord(entry)) continue;
				const label = asOptionalString(entry.label ?? entry.name ?? entry.service);
				const status = asOptionalString(entry.status ?? entry.state) ?? 'Unknown';
				if (!label) continue;
				items.push({
					label,
					status,
					tone: entry.tone !== undefined ? normalizeTone(entry.tone) : normalizeTone(status),
					detail: asOptionalString(entry.detail ?? entry.description),
					meta: asOptionalString(entry.meta ?? entry.uptime),
					action: normalizeActionItem(entry.action) ?? undefined
				});
			}
			if (items.length === 0) return { ok: false, reason: 'status_list requires at least one item.' };
			const block: StatusListBlock = {
				type: 'status_list',
				title: asOptionalString(raw.title),
				items
			};
			return { ok: true, block };
		}

		case 'tabs': {
			const rawTabs = Array.isArray(raw.tabs) ? raw.tabs : [];
			const tabs: TabItem[] = [];
			rawTabs.forEach((entry, idx) => {
				if (!isRecord(entry)) return;
				const label = asOptionalString(entry.label ?? entry.title) ?? `Tab ${idx + 1}`;
				const id = asOptionalString(entry.id) ?? `tab_${idx}`;
				const content = asOptionalString(entry.content ?? entry.markdown ?? entry.body);
				const blocks: GenUIBlock[] = [];
				if (Array.isArray(entry.blocks)) {
					for (const child of entry.blocks) {
						const repaired = repairAndValidateBlock(child, options);
						if (repaired.ok) blocks.push(repaired.block);
					}
				}
				if (!content && blocks.length === 0) return;
				tabs.push({
					id,
					label,
					badge: asOptionalString(entry.badge),
					content,
					blocks: blocks.length > 0 ? blocks : undefined
				});
			});
			if (tabs.length === 0) return { ok: false, reason: 'tabs requires at least one tab.' };
			const block: TabsBlock = {
				type: 'tabs',
				title: asOptionalString(raw.title),
				tabs
			};
			return { ok: true, block };
		}

		case 'callout': {
			const body = asOptionalString(raw.body ?? raw.content ?? raw.text ?? raw.message);
			if (!body) return { ok: false, reason: 'callout requires body text.' };
			const actions = Array.isArray(raw.actions)
				? raw.actions.map(normalizeActionItem).filter((a): a is GenUIActionItem => a !== null)
				: undefined;
			const block: CalloutBlock = {
				type: 'callout',
				tone: normalizeTone(raw.tone ?? raw.variant, 'info'),
				title: asOptionalString(raw.title),
				body,
				actions: actions && actions.length > 0 ? actions : undefined
			};
			return { ok: true, block };
		}

		case 'chart': {
			let chartTypeRaw = asString(raw.chartType ?? raw.chart_type ?? raw.kind).toLowerCase().trim();
			if (!chartTypeRaw) {
				if (rawType === 'line_chart') chartTypeRaw = 'line';
				else if (rawType.includes('horizontal')) chartTypeRaw = 'horizontal-bar';
				else chartTypeRaw = 'bar';
			}
			const chartType: ChartBlock['chartType'] =
				chartTypeRaw === 'line'
					? 'line'
					: chartTypeRaw === 'horizontal-bar' || chartTypeRaw === 'horizontal_bar'
						? 'horizontal-bar'
						: 'bar';

			const rawData = Array.isArray(raw.data) ? raw.data : Array.isArray(raw.series) ? raw.series : [];
			const data: ChartDatum[] = [];
			for (const pt of rawData) {
				if (!isRecord(pt)) continue;
				const label = asOptionalString(pt.label ?? pt.name ?? pt.x);
				const value = asNumber(pt.value ?? pt.y ?? pt.count);
				if (!label || value === null) continue;
				data.push({
					label,
					value,
					tone: pt.tone !== undefined ? normalizeTone(pt.tone) : undefined,
					series: asOptionalString(pt.series)
				});
			}
			if (data.length === 0) return { ok: false, reason: 'chart requires at least one numeric datum.' };
			const block: ChartBlock = {
				type: 'chart',
				chartType,
				title: asOptionalString(raw.title),
				subtitle: asOptionalString(raw.subtitle),
				unit: asOptionalString(raw.unit),
				data
			};
			return { ok: true, block };
		}

		case 'timeline': {
			const rawItems = Array.isArray(raw.items) ? raw.items : [];
			const items: TimelineItem[] = [];
			for (const entry of rawItems) {
				if (!isRecord(entry)) continue;
				const title = asOptionalString(entry.title ?? entry.event ?? entry.label);
				if (!title) continue;
				items.push({
					time: asOptionalString(entry.time ?? entry.timestamp),
					title,
					detail: asOptionalString(entry.detail ?? entry.description),
					tone: entry.tone !== undefined ? normalizeTone(entry.tone) : undefined,
					tag: asOptionalString(entry.tag)
				});
			}
			if (items.length === 0) return { ok: false, reason: 'timeline requires at least one item.' };
			const block: TimelineBlock = {
				type: 'timeline',
				title: asOptionalString(raw.title),
				items
			};
			return { ok: true, block };
		}

		case 'key_value': {
			const rawItems = Array.isArray(raw.items) ? raw.items : [];
			const items: KeyValueBlock['items'] = [];
			for (const entry of rawItems) {
				if (!isRecord(entry)) continue;
				const key = asOptionalString(entry.key ?? entry.label ?? entry.name);
				const value = asString(entry.value ?? entry.val ?? '', '').trim();
				if (!key || !value) continue;
				items.push({
					key,
					value,
					mono: entry.mono === true,
					copyable: entry.copyable === true,
					tone: entry.tone !== undefined ? normalizeTone(entry.tone) : undefined
				});
			}
			if (items.length === 0) return { ok: false, reason: 'key_value requires at least one item.' };
			const cols = asNumber(raw.columns);
			const block: KeyValueBlock = {
				type: 'key_value',
				title: asOptionalString(raw.title),
				columns: cols === 1 ? 1 : 2,
				items
			};
			return { ok: true, block };
		}

		case 'code_block': {
			const code = asString(raw.code ?? raw.content ?? raw.command, '');
			if (!code.trim()) return { ok: false, reason: 'code_block requires code text.' };
			const runRaw = isRecord(raw.runAction ?? raw.run_action)
				? ((raw.runAction ?? raw.run_action) as Record<string, unknown>)
				: null;
			const runAction =
				runRaw && asOptionalString(runRaw.action)
					? {
							label: asOptionalString(runRaw.label),
							action: asString(runRaw.action),
							payload: isRecord(runRaw.payload) ? runRaw.payload : undefined
						}
					: undefined;
			const block: CodeBlock = {
				type: 'code_block',
				title: asOptionalString(raw.title),
				language: asOptionalString(raw.language ?? raw.lang),
				code,
				runAction
			};
			return { ok: true, block };
		}

		case 'action_bar': {
			const rawActions = Array.isArray(raw.actions) ? raw.actions : [];
			const actions = rawActions
				.map(normalizeActionItem)
				.filter((a): a is GenUIActionItem => a !== null);
			if (actions.length === 0) return { ok: false, reason: 'action_bar requires actions.' };
			const block: ActionBarBlock = {
				type: 'action_bar',
				prompt: asOptionalString(raw.prompt ?? raw.title),
				actions
			};
			return { ok: true, block };
		}

		default: {
			if (options.allowCustom !== false) {
				return { ok: true, block: { ...raw, type: rawType } };
			}
			return { ok: false, reason: `Unknown component type "${rawType}".` };
		}
	}
}
