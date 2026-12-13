import type { Component } from 'svelte';
import type { GenUIActionEvent, GenUIBlock } from '@svelte-genui/core';
import ActionBar from './components/blocks/ActionBar.svelte';
import Callout from './components/blocks/Callout.svelte';
import ChartBlock from './components/blocks/ChartBlock.svelte';
import CodeBlock from './components/blocks/CodeBlock.svelte';
import DataTable from './components/blocks/DataTable.svelte';
import KeyValue from './components/blocks/KeyValue.svelte';
import MetricGrid from './components/blocks/MetricGrid.svelte';
import StatusList from './components/blocks/StatusList.svelte';
import TabsBlock from './components/blocks/TabsBlock.svelte';
import Timeline from './components/blocks/Timeline.svelte';

export interface GenUIClassSlots {
	root?: string;
	card?: string;
	header?: string;
	title?: string;
	badge?: string;
	table?: string;
	button?: string;
	input?: string;
	code?: string;
	callout?: string;
	tab?: string;
	tabActive?: string;
}

export interface GenUIBlockRenderProps<T extends GenUIBlock = any> {
	block: T;
	onAction?: (event: GenUIActionEvent) => void;
	classes?: GenUIClassSlots;
	registry?: GenUIRegistry;
}

export type GenUIRegistry = Record<string, Component<GenUIBlockRenderProps<any>>>;

export function createDefaultRegistry(): GenUIRegistry {
	return {
		metric_grid: MetricGrid,
		data_table: DataTable,
		status_list: StatusList,
		tabs: TabsBlock,
		callout: Callout,
		chart: ChartBlock,
		timeline: Timeline,
		key_value: KeyValue,
		code_block: CodeBlock,
		action_bar: ActionBar
	};
}

export function extendRegistry(overrides: Partial<GenUIRegistry>): GenUIRegistry {
	return {
		...createDefaultRegistry(),
		...overrides
	} as GenUIRegistry;
}
