export type GenUITone = 'neutral' | 'info' | 'success' | 'warn' | 'danger';

export type GenUIBuiltinType =
	| 'metric_grid'
	| 'data_table'
	| 'status_list'
	| 'tabs'
	| 'callout'
	| 'chart'
	| 'timeline'
	| 'key_value'
	| 'code_block'
	| 'action_bar';

export interface GenUIActionItem {
	label: string;
	action: string;
	variant?: 'primary' | 'secondary' | 'danger';
	payload?: Record<string, unknown>;
}

export interface GenUIActionEvent {
	action: string;
	label?: string;
	payload?: Record<string, unknown>;
	blockType: string;
}

export interface MetricItem {
	label: string;
	value: string;
	delta?: string;
	trend?: 'up' | 'down' | 'flat';
	tone?: GenUITone;
	hint?: string;
	sparkline?: number[];
}

export interface MetricGridBlock {
	type: 'metric_grid';
	title?: string;
	columns?: number;
	items: MetricItem[];
}

export interface DataTableColumn {
	key: string;
	label: string;
	align?: 'left' | 'center' | 'right';
	sortable?: boolean;
}

export interface DataTableBlock {
	type: 'data_table';
	title?: string;
	searchable?: boolean;
	columns: DataTableColumn[];
	rows: Array<Record<string, unknown>>;
	rowAction?: string;
}

export interface StatusListItem {
	label: string;
	status: string;
	tone?: GenUITone;
	detail?: string;
	meta?: string;
	action?: GenUIActionItem;
}

export interface StatusListBlock {
	type: 'status_list';
	title?: string;
	items: StatusListItem[];
}

export interface TabItem {
	id: string;
	label: string;
	badge?: string;
	content?: string;
	blocks?: GenUIBlock[];
}

export interface TabsBlock {
	type: 'tabs';
	title?: string;
	tabs: TabItem[];
}

export interface CalloutBlock {
	type: 'callout';
	tone?: GenUITone;
	title?: string;
	body: string;
	actions?: GenUIActionItem[];
}

export interface ChartDatum {
	label: string;
	value: number;
	tone?: GenUITone;
	series?: string;
}

export interface ChartBlock {
	type: 'chart';
	chartType: 'bar' | 'horizontal-bar' | 'line';
	title?: string;
	subtitle?: string;
	unit?: string;
	data: ChartDatum[];
}

export interface TimelineItem {
	time?: string;
	title: string;
	detail?: string;
	tone?: GenUITone;
	tag?: string;
}

export interface TimelineBlock {
	type: 'timeline';
	title?: string;
	items: TimelineItem[];
}

export interface KeyValueItem {
	key: string;
	value: string;
	mono?: boolean;
	copyable?: boolean;
	tone?: GenUITone;
}

export interface KeyValueBlock {
	type: 'key_value';
	title?: string;
	columns?: 1 | 2;
	items: KeyValueItem[];
}

export interface CodeBlock {
	type: 'code_block';
	title?: string;
	language?: string;
	code: string;
	runAction?: {
		label?: string;
		action: string;
		payload?: Record<string, unknown>;
	};
}

export interface ActionBarBlock {
	type: 'action_bar';
	prompt?: string;
	actions: GenUIActionItem[];
}

export type GenUIBuiltinBlock =
	| MetricGridBlock
	| DataTableBlock
	| StatusListBlock
	| TabsBlock
	| CalloutBlock
	| ChartBlock
	| TimelineBlock
	| KeyValueBlock
	| CodeBlock
	| ActionBarBlock;

export interface CustomGenUIBlock {
	type: string;
	[key: string]: unknown;
}

export type GenUIBlock = GenUIBuiltinBlock | CustomGenUIBlock;

export function isBuiltinBlock<K extends GenUIBuiltinType>(
	block: GenUIBlock,
	type: K
): block is Extract<GenUIBuiltinBlock, { type: K }> {
	return block.type === type;
}

export type GenUIBlockInput = Record<string, unknown>;

export type GenUISegment =
	| { kind: 'markdown'; content: string }
	| { kind: 'block'; block: GenUIBlock }
	| { kind: 'streaming'; blockTypeHint?: string; raw: string }
	| { kind: 'fallback'; raw: string; reason: string };
