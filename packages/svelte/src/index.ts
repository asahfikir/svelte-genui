export { default as GenUIRenderer } from './components/GenUIRenderer.svelte';
export { default as GenUIProvider } from './components/GenUIProvider.svelte';
export { default as GenUIMarkdownBlock } from './components/MarkdownBlock.svelte';
export { default as GenUIBlockSwitch } from './components/BlockSwitch.svelte';
export { default as GenUIIcon } from './components/Icon.svelte';

export { default as MetricGrid } from './components/blocks/MetricGrid.svelte';
export { default as DataTable } from './components/blocks/DataTable.svelte';
export { default as StatusList } from './components/blocks/StatusList.svelte';
export { default as Tabs } from './components/blocks/TabsBlock.svelte';
export { default as Callout } from './components/blocks/Callout.svelte';
export { default as Chart } from './components/blocks/ChartBlock.svelte';
export { default as Timeline } from './components/blocks/Timeline.svelte';
export { default as KeyValue } from './components/blocks/KeyValue.svelte';
export { default as Code } from './components/blocks/CodeBlock.svelte';
export { default as ActionBar } from './components/blocks/ActionBar.svelte';

export {
	createDefaultRegistry,
	extendRegistry,
	type GenUIBlockRenderProps,
	type GenUIClassSlots,
	type GenUIRegistry
} from './registry';
export {
	getGenUIContext,
	setGenUIContext,
	type GenUIContextValue,
	type GenUIMarkdownComponent,
	type GenUIMarkdownRenderer,
	type GenUIMode,
	type GenUIThemeName
} from './context';
export { HEROICON_PATHS, type HeroiconName } from './icons';

export * from '@svelte-genui/core';
