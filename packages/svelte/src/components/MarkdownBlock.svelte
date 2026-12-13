<script lang="ts">
	import { renderMarkdown as defaultRenderMarkdown } from '@svelte-genui/core';
	import {
		getGenUIContext,
		type GenUIMarkdownComponent,
		type GenUIMarkdownRenderer
	} from '../context';

	let {
		content,
		renderMarkdown,
		markdownComponent,
		class: className = ''
	}: {
		content: string;
		renderMarkdown?: GenUIMarkdownRenderer;
		markdownComponent?: GenUIMarkdownComponent;
		class?: string;
	} = $props();

	const ctx = getGenUIContext();

	let CustomComponent = $derived(markdownComponent ?? ctx?.markdownComponent);
	let activeRender = $derived(renderMarkdown ?? ctx?.renderMarkdown ?? defaultRenderMarkdown);
	let html = $derived(CustomComponent ? '' : activeRender(content));
</script>

{#if CustomComponent}
	<CustomComponent {content} class={className} />
{:else}
	<div class="genui-md select-text {className}">
		{@html html}
	</div>
{/if}
