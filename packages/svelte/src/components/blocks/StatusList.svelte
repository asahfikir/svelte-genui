<script lang="ts">
	import type { GenUIActionEvent, StatusListBlock } from '@svelte-genui/core';
	import type { HeroiconName } from '../../icons';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';

	let {
		block,
		onAction,
		classes = {}
	}: {
		block: StatusListBlock;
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
		if (tone === 'info') return 'genui-tone-info';
		return 'genui-tone-neutral';
	}
</script>

<section class="genui-card {classes.card ?? ''}">
	{#if block.title}
		<header class="genui-card-head {classes.header ?? ''}">
			<h3 class="genui-card-title {classes.title ?? ''}">{block.title}</h3>
		</header>
	{/if}

	<div class="genui-status-list">
		{#each block.items as item, idx (idx)}
			<div class="genui-status-row">
				<div class="genui-status-top">
					<div class="genui-status-left">
						<span class={toneClass(item.tone)}>
							<Icon name={iconForTone(item.tone)} size={16} />
						</span>
						<span class="genui-status-name">{item.label}</span>
						{#if item.meta}
							<span class="genui-subtitle" style="margin: 0;">· {item.meta}</span>
						{/if}
					</div>

					<div class="genui-status-right">
						<span class="genui-badge {classes.badge ?? ''}" data-tone={item.tone ?? 'neutral'}>
							{item.status}
						</span>
						{#if item.action}
							<button
								type="button"
								class="genui-btn genui-btn-sm {classes.button ?? ''}"
								data-variant={item.action.variant ?? 'secondary'}
								onclick={() =>
									onAction?.({
										action: item.action!.action,
										label: item.action!.label,
										payload: item.action!.payload,
										blockType: 'status_list'
									})}
							>
								{item.action.label}
							</button>
						{/if}
					</div>
				</div>

				{#if item.detail}
					<p class="genui-status-detail">{item.detail}</p>
				{/if}
			</div>
		{/each}
	</div>
</section>
