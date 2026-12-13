<script lang="ts">
	import type { GenUIActionEvent, KeyValueBlock } from '@svelte-genui/core';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';

	let {
		block,
		classes = {}
	}: {
		block: KeyValueBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();

	let copiedIdx = $state<number | null>(null);

	async function copyValue(val: string, idx: number) {
		if (typeof navigator === 'undefined' || !navigator.clipboard) return;
		try {
			await navigator.clipboard.writeText(val);
			copiedIdx = idx;
			setTimeout(() => {
				if (copiedIdx === idx) copiedIdx = null;
			}, 1500);
		} catch {
			// Ignore clipboard errors
		}
	}
</script>

<section class="genui-card {classes.card ?? ''}">
	{#if block.title}
		<header class="genui-card-head {classes.header ?? ''}">
			<h3 class="genui-card-title {classes.title ?? ''}">{block.title}</h3>
		</header>
	{/if}

	<div
		class="genui-kv-grid"
		style={block.columns === 1 ? 'grid-template-columns: 1fr;' : ''}
	>
		{#each block.items as item, idx (idx)}
			<div class="genui-subcard" style="display: flex; align-items: flex-start; justify-content: space-between; gap: 0.5rem;">
				<div style="min-width: 0;">
					<div class="genui-kv-key">{item.key}</div>
					<div class="genui-kv-val {item.mono ? 'genui-mono' : ''}">{item.value}</div>
				</div>

				{#if item.copyable}
					<button
						type="button"
						class="genui-btn genui-btn-sm {classes.button ?? ''}"
						aria-label="Copy {item.key}"
						onclick={() => copyValue(item.value, idx)}
					>
						<Icon name={copiedIdx === idx ? 'check' : 'clipboard'} size={12} />
					</button>
				{/if}
			</div>
		{/each}
	</div>
</section>
