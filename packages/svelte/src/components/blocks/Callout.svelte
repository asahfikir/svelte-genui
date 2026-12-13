<script lang="ts">
	import type { CalloutBlock, GenUIActionEvent } from '@svelte-genui/core';
	import type { HeroiconName } from '../../icons';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';
	import MarkdownBlock from '../MarkdownBlock.svelte';

	let {
		block,
		onAction,
		classes = {}
	}: {
		block: CalloutBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();

	function iconForTone(tone?: string): HeroiconName {
		if (tone === 'success') return 'check-circle';
		if (tone === 'warn') return 'exclamation-triangle';
		if (tone === 'danger') return 'x-circle';
		return 'information-circle';
	}

	function toneClass(tone?: string): string {
		if (tone === 'success') return 'genui-tone-success';
		if (tone === 'warn') return 'genui-tone-warn';
		if (tone === 'danger') return 'genui-tone-danger';
		return 'genui-tone-info';
	}
</script>

<div class="genui-callout {classes.callout ?? ''}" data-tone={block.tone ?? 'info'}>
	<span class={toneClass(block.tone)} style="margin-top: 2px;">
		<Icon name={iconForTone(block.tone)} size={18} />
	</span>

	<div style="min-width: 0; flex: 1;">
		{#if block.title}
			<h4 class="genui-card-title {classes.title ?? ''}" style="margin-bottom: 0.25rem;">
				{block.title}
			</h4>
		{/if}

		<MarkdownBlock content={block.body} />

		{#if block.actions && block.actions.length > 0}
			<div class="genui-action-row" style="margin-top: 0.6rem;">
				{#each block.actions as act, idx (idx)}
					<button
						type="button"
						class="genui-btn genui-btn-sm {classes.button ?? ''}"
						data-variant={act.variant ?? 'secondary'}
						onclick={() =>
							onAction?.({
								action: act.action,
								label: act.label,
								payload: act.payload,
								blockType: 'callout'
							})}
					>
						{act.label}
					</button>
				{/each}
			</div>
		{/if}
	</div>
</div>
