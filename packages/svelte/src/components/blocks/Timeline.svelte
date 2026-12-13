<script lang="ts">
	import type { GenUIActionEvent, TimelineBlock } from '@svelte-genui/core';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';

	let {
		block,
		classes = {}
	}: {
		block: TimelineBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();

	function dotColor(tone?: string): string {
		if (tone === 'success') return 'var(--genui-ok)';
		if (tone === 'warn') return 'var(--genui-warn)';
		if (tone === 'danger') return 'var(--genui-danger)';
		if (tone === 'info') return 'var(--genui-info)';
		return 'var(--genui-accent)';
	}
</script>

<section class="genui-card {classes.card ?? ''}">
	{#if block.title}
		<header class="genui-card-head {classes.header ?? ''}">
			<h3 class="genui-card-title {classes.title ?? ''}">{block.title}</h3>
		</header>
	{/if}

	<div class="genui-timeline">
		{#each block.items as item, idx (idx)}
			<div class="genui-timeline-item">
				<span class="genui-timeline-dot" style="background: {dotColor(item.tone)};"></span>
				<div style="display: flex; align-items: center; justify-content: space-between; gap: 0.45rem; flex-wrap: wrap;">
					<span style="font-weight: 600; color: var(--genui-text);">{item.title}</span>
					<div style="display: flex; align-items: center; gap: 0.35rem;">
						{#if item.tag}
							<span class="genui-badge {classes.badge ?? ''}" data-tone={item.tone ?? 'neutral'}>
								{item.tag}
							</span>
						{/if}
						{#if item.time}
							<span class="genui-subtitle" style="margin: 0; display: inline-flex; align-items: center; gap: 0.2rem;">
								<Icon name="clock" size={11} />
								{item.time}
							</span>
						{/if}
					</div>
				</div>
				{#if item.detail}
					<p class="genui-subtitle" style="margin-top: 0.2rem;">{item.detail}</p>
				{/if}
			</div>
		{/each}
	</div>
</section>
