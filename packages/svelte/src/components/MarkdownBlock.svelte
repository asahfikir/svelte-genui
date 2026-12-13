<script lang="ts">
	import { renderMarkdown } from '@svelte-genui/core';

	let {
		content,
		class: className = ''
	}: {
		content: string;
		class?: string;
	} = $props();

	let html = $derived(renderMarkdown(content));
</script>

<div class="genui-md select-text {className}">
	{@html html}
</div>
