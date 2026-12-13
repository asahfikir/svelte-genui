<script lang="ts">
	import type { GenUIActionEvent, GenUIBlock } from '@svelte-genui/core';
	import { createDefaultRegistry, type GenUIClassSlots, type GenUIRegistry } from '../registry';
	import FallbackBlock from './FallbackBlock.svelte';

	let {
		block,
		onAction,
		classes = {},
		registry
	}: {
		block: GenUIBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
		registry?: GenUIRegistry;
	} = $props();

	let resolvedRegistry = $derived(registry ?? createDefaultRegistry());
	let Comp = $derived(resolvedRegistry[block.type]);
</script>

{#if Comp}
	<Comp {block} {onAction} {classes} registry={resolvedRegistry} />
{:else}
	<FallbackBlock
		raw={JSON.stringify(block, null, 2)}
		reason={`No renderer registered for "${block.type}"`}
		{classes}
	/>
{/if}
