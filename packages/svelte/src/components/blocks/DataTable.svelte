<script lang="ts">
	import type { DataTableBlock, GenUIActionEvent } from '@svelte-genui/core';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';

	let {
		block,
		onAction,
		classes = {}
	}: {
		block: DataTableBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();

	let search = $state('');
	let sortKey = $state<string | null>(null);
	let sortDir = $state<'asc' | 'desc'>('asc');

	function toggleSort(key: string) {
		if (sortKey === key) {
			sortDir = sortDir === 'asc' ? 'desc' : 'asc';
		} else {
			sortKey = key;
			sortDir = 'asc';
		}
	}

	let filteredRows = $derived.by(() => {
		const q = search.trim().toLowerCase();
		const base = q
			? block.rows.filter((row) =>
					block.columns.some((col) =>
						String(row[col.key] ?? '')
							.toLowerCase()
							.includes(q)
					)
				)
			: block.rows;

		if (!sortKey) return base;
		const key = sortKey;
		const factor = sortDir === 'asc' ? 1 : -1;
		return [...base].sort((a, b) => {
			const av = a[key];
			const bv = b[key];
			const an = Number(av);
			const bn = Number(bv);
			if (av !== '' && bv !== '' && Number.isFinite(an) && Number.isFinite(bn)) {
				return (an - bn) * factor;
			}
			return String(av ?? '').localeCompare(String(bv ?? '')) * factor;
		});
	});
</script>

<section class="genui-card {classes.card ?? ''}">
	{#if block.title || block.searchable}
		<div class="genui-table-toolbar">
			<div>
				{#if block.title}
					<h3 class="genui-card-title {classes.title ?? ''}">{block.title}</h3>
				{/if}
				<p class="genui-subtitle">
					Showing {filteredRows.length} of {block.rows.length} rows
				</p>
			</div>

			{#if block.searchable}
				<div class="genui-search-wrap">
					<span class="genui-search-icon">
						<Icon name="magnifying-glass" size={14} />
					</span>
					<input
						type="search"
						bind:value={search}
						placeholder="Filter rows..."
						aria-label="Filter table rows"
						class="genui-input genui-search-input {classes.input ?? ''}"
					/>
				</div>
			{/if}
		</div>
	{/if}

	<div class="genui-table-wrap">
		<table class="genui-table {classes.table ?? ''}">
			<thead>
				<tr>
					{#each block.columns as col (col.key)}
						<th style="text-align: {col.align ?? 'left'}">
							{#if col.sortable !== false}
								<button type="button" onclick={() => toggleSort(col.key)}>
									<span>{col.label}</span>
									{#if sortKey === col.key}
										<Icon name={sortDir === 'asc' ? 'chevron-up' : 'chevron-down'} size={12} />
									{:else}
										<Icon name="arrows-up-down" size={12} />
									{/if}
								</button>
							{:else}
								{col.label}
							{/if}
						</th>
					{/each}
				</tr>
			</thead>
			<tbody>
				{#if filteredRows.length === 0}
					<tr>
						<td colspan={block.columns.length} style="text-align: center; opacity: 0.7;">
							No matching rows.
						</td>
					</tr>
				{:else}
					{#each filteredRows as row, idx (idx)}
						<tr
							class={block.rowAction ? 'is-clickable' : ''}
							onclick={() => {
								if (block.rowAction) {
									onAction?.({
										action: block.rowAction,
										label: String(row[block.columns[0]?.key ?? ''] ?? 'Row'),
										payload: { row },
										blockType: 'data_table'
									});
								}
							}}
						>
							{#each block.columns as col (col.key)}
								<td style="text-align: {col.align ?? 'left'}">
									{row[col.key] ?? '—'}
								</td>
							{/each}
						</tr>
					{/each}
				{/if}
			</tbody>
		</table>
	</div>
</section>
