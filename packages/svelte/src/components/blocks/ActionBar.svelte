<script lang="ts">
	import type { ActionBarBlock, GenUIActionEvent } from '@svelte-genui/core';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';

	let {
		block,
		onAction,
		classes = {}
	}: {
		block: ActionBarBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();
</script>

<section class="genui-card {classes.card ?? ''}">
	{#if block.prompt}
		<div class="genui-card-head {classes.header ?? ''}" style="margin-bottom: 0.5rem;">
			<span style="display: inline-flex; align-items: center; gap: 0.35rem; font-size: 11.5px; color: var(--genui-text-muted);">
				<Icon name="bolt" size={13} />
				{block.prompt}
			</span>
		</div>
	{/if}

	<div class="genui-action-row">
		{#each block.actions as act, idx (idx)}
			<button
				type="button"
				class="genui-btn {classes.button ?? ''}"
				data-variant={act.variant ?? 'secondary'}
				onclick={() =>
					onAction?.({
						action: act.action,
						label: act.label,
						payload: act.payload,
						blockType: 'action_bar'
					})}
			>
				{act.label}
			</button>
		{/each}
	</div>
</section>
