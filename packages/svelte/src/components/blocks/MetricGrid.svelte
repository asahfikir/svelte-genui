<script lang="ts">
	import type { GenUIActionEvent, MetricGridBlock } from '@svelte-genui/core';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';

	let {
		block,
		classes = {}
	}: {
		block: MetricGridBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();

	let gridStyle = $derived(
		block.columns
			? `grid-template-columns: repeat(${Math.min(Math.max(block.columns, 1), 6)}, minmax(0, 1fr));`
			: ''
	);

	function sparkPoints(values: number[]): string {
		if (values.length < 2) return '';
		const min = Math.min(...values);
		const max = Math.max(...values);
		const span = max - min || 1;
		return values
			.map((v, idx) => {
				const x = (idx / (values.length - 1)) * 72;
				const y = 18 - ((v - min) / span) * 14;
				return `${x.toFixed(1)},${y.toFixed(1)}`;
			})
			.join(' ');
	}

	function toneClass(tone?: string): string {
		if (tone === 'success') return 'genui-tone-success';
		if (tone === 'warn') return 'genui-tone-warn';
		if (tone === 'danger') return 'genui-tone-danger';
		if (tone === 'info') return 'genui-tone-info';
		if (tone === 'data') return 'genui-tone-data';
		return 'genui-tone-neutral';
	}
</script>

<section class="genui-card {classes.card ?? ''}">
	{#if block.title}
		<header class="genui-card-head {classes.header ?? ''}">
			<h3 class="genui-card-title {classes.title ?? ''}">{block.title}</h3>
		</header>
	{/if}

	<div class="genui-metric-grid" style={gridStyle}>
		{#each block.items as item, idx (idx)}
			<div class="genui-subcard">
				<div class="genui-metric-label">{item.label}</div>
				<div class="genui-metric-val-row">
					<span class="genui-metric-val">{item.value}</span>
					{#if item.delta}
						<span class="genui-metric-delta {toneClass(item.tone)}">
							{#if item.trend === 'up'}
								<Icon name="arrow-trending-up" size={13} />
							{:else if item.trend === 'down'}
								<Icon name="arrow-trending-down" size={13} />
							{/if}
							{item.delta}
						</span>
					{/if}
				</div>

				{#if item.sparkline && item.sparkline.length >= 2}
					<svg
						viewBox="0 0 72 20"
						width="100%"
						height="20"
						preserveAspectRatio="none"
						aria-hidden="true"
						style="margin-top: 0.35rem; display: block;"
						class={toneClass(item.tone ?? 'data')}
					>
						<polyline
							fill="none"
							stroke="currentColor"
							stroke-width="1.6"
							stroke-linecap="round"
							stroke-linejoin="round"
							points={sparkPoints(item.sparkline)}
						/>
					</svg>
				{/if}

				{#if item.hint}
					<p class="genui-subtitle">{item.hint}</p>
				{/if}
			</div>
		{/each}
	</div>
</section>
