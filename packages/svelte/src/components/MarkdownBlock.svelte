<script lang="ts">
	import {
		renderMarkdown as defaultRenderMarkdown,
		type AllowImagesPolicy
	} from '@svelte-genui/core';
	import {
		getGenUIContext,
		type GenUIMarkdownComponent,
		type GenUIMarkdownRenderer
	} from '../context';

	let {
		content,
		renderMarkdown,
		markdownComponent,
		allowImages,
		class: className = ''
	}: {
		content: string;
		renderMarkdown?: GenUIMarkdownRenderer;
		markdownComponent?: GenUIMarkdownComponent;
		allowImages?: AllowImagesPolicy;
		class?: string;
	} = $props();

	const ctx = getGenUIContext();

	let CustomComponent = $derived(markdownComponent ?? ctx?.markdownComponent);
	let customRender = $derived(renderMarkdown ?? ctx?.renderMarkdown);
	let activeAllowImages = $derived(allowImages ?? ctx?.allowImages ?? false);
	let html = $derived(
		CustomComponent
			? ''
			: customRender
				? customRender(content)
				: defaultRenderMarkdown(content, { allowImages: activeAllowImages })
	);
</script>

{#if CustomComponent}
	<CustomComponent {content} class={className} />
{:else}
	<div class="genui-md select-text {className}">
		{@html html}
	</div>
{/if}
