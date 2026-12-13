<script lang="ts">
	import {
		parseGenUI,
		type AllowImagesPolicy,
		type GenUIActionEvent,
		type GenUIBlockInput
	} from '@svelte-genui/core';
	import {
		getGenUIContext,
		setGenUIContext,
		type GenUIMarkdownComponent,
		type GenUIMarkdownRenderer,
		type GenUIMode,
		type GenUIThemeName
	} from '../context';
	import { createDefaultRegistry, type GenUIClassSlots, type GenUIRegistry } from '../registry';
	import BlockSwitch from './BlockSwitch.svelte';
	import FallbackBlock from './FallbackBlock.svelte';
	import MarkdownBlock from './MarkdownBlock.svelte';
	import StreamingBlock from './StreamingBlock.svelte';

	let {
		content,
		theme,
		mode,
		unstyled,
		classes,
		registry,
		onAction,
		renderMarkdown,
		markdownComponent,
		allowImages,
		allowCustom = true,
		class: className = '',
		style = ''
	}: {
		content: string | GenUIBlockInput | GenUIBlockInput[];
		theme?: GenUIThemeName;
		mode?: GenUIMode;
		unstyled?: boolean;
		classes?: GenUIClassSlots;
		registry?: GenUIRegistry;
		onAction?: (event: GenUIActionEvent) => void;
		renderMarkdown?: GenUIMarkdownRenderer;
		markdownComponent?: GenUIMarkdownComponent;
		allowImages?: AllowImagesPolicy;
		allowCustom?: boolean;
		class?: string;
		style?: string;
	} = $props();

	const parentCtx = getGenUIContext();

	let activeTheme = $derived(theme ?? parentCtx?.theme ?? 'neutral');
	let activeMode = $derived(mode ?? parentCtx?.mode ?? 'auto');
	let isUnstyled = $derived(unstyled ?? parentCtx?.unstyled ?? false);
	let activeClasses = $derived({ ...(parentCtx?.classes ?? {}), ...(classes ?? {}) });
	let activeRegistry = $derived(registry ?? parentCtx?.registry ?? createDefaultRegistry());
	let activeAction = $derived(onAction ?? parentCtx?.onAction);
	let activeRenderMarkdown = $derived(renderMarkdown ?? parentCtx?.renderMarkdown);
	let activeMarkdownComponent = $derived(markdownComponent ?? parentCtx?.markdownComponent);
	let activeAllowImages = $derived(allowImages ?? parentCtx?.allowImages ?? false);

	setGenUIContext({
		get theme() {
			return activeTheme;
		},
		get mode() {
			return activeMode;
		},
		get unstyled() {
			return isUnstyled;
		},
		get classes() {
			return activeClasses;
		},
		get registry() {
			return activeRegistry;
		},
		get onAction() {
			return activeAction;
		},
		get renderMarkdown() {
			return activeRenderMarkdown;
		},
		get markdownComponent() {
			return activeMarkdownComponent;
		},
		get allowImages() {
			return activeAllowImages;
		}
	});

	let segments = $derived(parseGenUI(content, { allowCustom }));
</script>

<div
	class="genui-root {activeClasses.root ?? ''} {className}"
	data-genui-theme={activeTheme}
	data-genui-mode={activeMode}
	data-genui-unstyled={isUnstyled ? 'true' : undefined}
	{style}
>
	{#each segments as seg, idx (idx)}
		{#if seg.kind === 'markdown'}
			<MarkdownBlock
				content={seg.content}
				renderMarkdown={activeRenderMarkdown}
				markdownComponent={activeMarkdownComponent}
				allowImages={activeAllowImages}
			/>
		{:else if seg.kind === 'streaming'}
			<StreamingBlock blockTypeHint={seg.blockTypeHint} classes={activeClasses} />
		{:else if seg.kind === 'fallback'}
			<FallbackBlock raw={seg.raw} reason={seg.reason} classes={activeClasses} />
		{:else}
			<BlockSwitch
				block={seg.block}
				onAction={activeAction}
				classes={activeClasses}
				registry={activeRegistry}
			/>
		{/if}
	{/each}
</div>
