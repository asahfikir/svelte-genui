<script lang="ts">
	import type { GenUIClassSlots } from '../registry';
	import Icon from './Icon.svelte';

	let {
		blockTypeHint,
		classes = {}
	}: {
		blockTypeHint?: string;
		classes?: GenUIClassSlots;
	} = $props();
</script>

<section class="genui-card {classes.card ?? ''}" aria-busy="true">
	<div class="genui-card-head {classes.header ?? ''}" style="margin-bottom: 0.55rem;">
		<span style="display: inline-flex; align-items: center; gap: 0.4rem; font-size: 11.5px; color: var(--genui-text-muted);">
			<Icon name="sparkles" size={14} />
			<span>{blockTypeHint ? `Streaming ${blockTypeHint}...` : 'Generating interactive widget...'}</span>
		</span>
	</div>
	<div style="display: flex; flex-direction: column; gap: 0.45rem;">
		<div class="genui-skeleton-bar" style="width: 72%;"></div>
		<div class="genui-skeleton-bar" style="width: 92%;"></div>
		<div class="genui-skeleton-bar" style="width: 56%;"></div>
	</div>
</section>
