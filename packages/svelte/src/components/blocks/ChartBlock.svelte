<script lang="ts">
	import type { ChartBlock, GenUIActionEvent } from '@svelte-genui/core';
	import type { GenUIClassSlots } from '../../registry';

	let {
		block,
		classes = {}
	}: {
		block: ChartBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();

	let hoveredIdx = $state<number | null>(null);

	const W = 420;
	const H = 160;
	const PAD_X = 28;
	const PAD_Y = 18;
	const PLOT_W = W - PAD_X * 2;
	const PLOT_H = H - PAD_Y * 2;

	let maxVal = $derived(Math.max(...block.data.map((d) => d.value), 1));
	let unit = $derived(block.unit ?? '');
	let barCount = $derived(Math.max(block.data.length, 1));
	let barSlotW = $derived(PLOT_W / barCount);
	let barWidth = $derived(Math.min(38, barSlotW * 0.62));

	function colorVar(tone?: string): string {
		if (tone === 'success') return 'var(--genui-ok, #16a34a)';
		if (tone === 'warn') return 'var(--genui-warn, #d97706)';
		if (tone === 'danger') return 'var(--genui-danger, #dc2626)';
		if (tone === 'info') return 'var(--genui-info, #0284c7)';
		return 'var(--genui-data, var(--genui-accent, #0d9488))';
	}

	let linePoints = $derived.by(() => {
		const len = block.data.length;
		return block.data.map((d, idx) => {
			const x = len === 1 ? PAD_X + PLOT_W / 2 : PAD_X + (idx / (len - 1)) * PLOT_W;
			const y = PAD_Y + PLOT_H - (d.value / maxVal) * (PLOT_H - 6);
			return { x, y, d, idx };
		});
	});

	let polylineStr = $derived(linePoints.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '));
	let areaStr = $derived.by(() => {
		if (linePoints.length === 0) return '';
		const first = linePoints[0];
		const last = linePoints[linePoints.length - 1];
		const baseY = PAD_Y + PLOT_H;
		return `${polylineStr} ${last.x.toFixed(1)},${baseY} ${first.x.toFixed(1)},${baseY}`;
	});
</script>

<section class="genui-card {classes.card ?? ''}">
	<header class="genui-card-head {classes.header ?? ''}">
		<div>
			{#if block.title}
				<h3 class="genui-card-title {classes.title ?? ''}">{block.title}</h3>
			{/if}
			{#if block.subtitle}
				<p class="genui-subtitle">{block.subtitle}</p>
			{/if}
		</div>

		{#if hoveredIdx !== null && block.data[hoveredIdx]}
			{@const active = block.data[hoveredIdx]}
			<span class="genui-badge {classes.badge ?? ''}" data-tone={active.tone ?? 'info'}>
				{active.label}: {active.value}{unit}
			</span>
		{/if}
	</header>

	{#if block.chartType === 'horizontal-bar'}
		<div style="display: flex; flex-direction: column; gap: 0.48rem;">
			{#each block.data as d, idx (idx)}
				{@const pct = Math.max(4, Math.round((d.value / maxVal) * 100))}
				<div
					role="group"
					onmouseenter={() => (hoveredIdx = idx)}
					onmouseleave={() => (hoveredIdx = null)}
					style="display: grid; grid-template-columns: minmax(84px, 32%) 1fr auto; align-items: center; gap: 0.5rem;"
				>
					<span style="overflow: hidden; text-overflow: ellipsis; white-space: nowrap; font-size: 11px;">
						{d.label}
					</span>
					<div
						style="height: 10px; border-radius: 9999px; background: var(--genui-surface-alt); overflow: hidden; border: 1px solid var(--genui-border);"
					>
						<div
							style="height: 100%; width: {pct}%; border-radius: 9999px; background: {colorVar(d.tone)}; transition: width 220ms ease;"
						></div>
					</div>
					<span class="genui-mono" style="font-size: 11px; font-weight: 600;">
						{d.value}{unit}
					</span>
				</div>
			{/each}
		</div>
	{:else if block.chartType === 'line'}
		<svg viewBox="0 0 {W} {H}" width="100%" style="display: block; height: auto; max-height: 185px;">
			{#each [0.25, 0.5, 0.75, 1] as step (step)}
				{@const gy = PAD_Y + PLOT_H * (1 - step)}
				<line
					x1={PAD_X}
					y1={gy}
					x2={W - PAD_X}
					y2={gy}
					stroke="var(--genui-border)"
					stroke-dasharray="3 3"
				/>
			{/each}

			{#if areaStr}
				<polygon points={areaStr} fill="var(--genui-data-soft, var(--genui-accent-soft))" />
			{/if}

			{#if polylineStr}
				<polyline
					fill="none"
					stroke="var(--genui-data, var(--genui-accent))"
					stroke-width="2.2"
					stroke-linecap="round"
					stroke-linejoin="round"
					points={polylineStr}
				/>
			{/if}

			{#each linePoints as pt (pt.idx)}
				<circle
					cx={pt.x}
					cy={pt.y}
					r={hoveredIdx === pt.idx ? 5 : 3.5}
					fill={colorVar(pt.d.tone)}
					stroke="var(--genui-surface)"
					stroke-width="1.5"
					role="img"
					aria-label="{pt.d.label}: {pt.d.value}{unit}"
					onmouseenter={() => (hoveredIdx = pt.idx)}
					onmouseleave={() => (hoveredIdx = null)}
					style="cursor: pointer;"
				/>
				<text
					x={pt.x}
					y={H - 4}
					text-anchor="middle"
					font-size="9.5"
					fill="var(--genui-text-muted)"
				>
					{pt.d.label}
				</text>
			{/each}
		</svg>
	{:else}
		<!-- Vertical Bar Chart -->
		<svg viewBox="0 0 {W} {H}" width="100%" style="display: block; height: auto; max-height: 185px;">
			{#each [0.25, 0.5, 0.75, 1] as step (step)}
				{@const gy = PAD_Y + PLOT_H * (1 - step)}
				<line
					x1={PAD_X}
					y1={gy}
					x2={W - PAD_X}
					y2={gy}
					stroke="var(--genui-border)"
					stroke-dasharray="3 3"
				/>
			{/each}

			{#each block.data as d, idx (idx)}
				{@const barH = Math.max(4, (d.value / maxVal) * (PLOT_H - 10))}
				{@const bx = PAD_X + idx * barSlotW + (barSlotW - barWidth) / 2}
				{@const by = PAD_Y + PLOT_H - barH}
				<g
					role="img"
					aria-label="{d.label}: {d.value}{unit}"
					onmouseenter={() => (hoveredIdx = idx)}
					onmouseleave={() => (hoveredIdx = null)}
					style="cursor: pointer;"
				>
					<rect
						x={bx}
						y={by}
						width={barWidth}
						height={barH}
						rx="4"
						fill={colorVar(d.tone)}
						opacity={hoveredIdx === null || hoveredIdx === idx ? 0.92 : 0.45}
					/>
					<text
						x={bx + barWidth / 2}
						y={by - 4}
						text-anchor="middle"
						font-size="9.5"
						font-weight="600"
						fill="var(--genui-text)"
					>
						{d.value}{unit}
					</text>
					<text
						x={bx + barWidth / 2}
						y={H - 4}
						text-anchor="middle"
						font-size="9.5"
						fill="var(--genui-text-muted)"
					>
						{d.label}
					</text>
				</g>
			{/each}
		</svg>
	{/if}
</section>
