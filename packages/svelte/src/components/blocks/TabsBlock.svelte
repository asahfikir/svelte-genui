<script lang="ts">
	import type { GenUIActionEvent, TabsBlock } from '@svelte-genui/core';
	import type { GenUIClassSlots, GenUIRegistry } from '../../registry';
	import BlockSwitch from '../BlockSwitch.svelte';
	import MarkdownBlock from '../MarkdownBlock.svelte';

	let {
		block,
		onAction,
		classes = {},
		registry
	}: {
		block: TabsBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
		registry?: GenUIRegistry;
	} = $props();

	let activeId = $state<string>('');

	$effect(() => {
		if (block.tabs.length > 0 && !block.tabs.some((t) => t.id === activeId)) {
			activeId = block.tabs[0].id;
		}
	});

	let currentTab = $derived(block.tabs.find((t) => t.id === activeId) ?? block.tabs[0]);
</script>

<section class="genui-card {classes.card ?? ''}">
	{#if block.title}
		<header class="genui-card-head {classes.header ?? ''}">
			<h3 class="genui-card-title {classes.title ?? ''}">{block.title}</h3>
		</header>
	{/if}

	<div role="tablist" class="genui-tabs-strip">
		{#each block.tabs as tab (tab.id)}
			{@const isActive = currentTab?.id === tab.id}
			<button
				type="button"
				role="tab"
				aria-selected={isActive}
				data-active={isActive}
				class="genui-tab-btn {classes.tab ?? ''} {isActive ? (classes.tabActive ?? '') : ''}"
				onclick={() => (activeId = tab.id)}
			>
				<span>{tab.label}</span>
				{#if tab.badge}
					<span class="genui-badge {classes.badge ?? ''}">{tab.badge}</span>
				{/if}
			</button>
		{/each}
	</div>

	{#if currentTab}
		<div role="tabpanel" style="display: flex; flex-direction: column; gap: 0.65rem;">
			{#if currentTab.content}
				<MarkdownBlock content={currentTab.content} />
			{/if}
			{#if currentTab.blocks && currentTab.blocks.length > 0}
				{#each currentTab.blocks as child, idx (idx)}
					<BlockSwitch block={child} {onAction} {classes} {registry} />
				{/each}
			{/if}
		</div>
	{/if}
</section>
