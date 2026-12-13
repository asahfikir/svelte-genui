<script lang="ts">
	import {
		parseGenUI,
		type GenUIActionEvent,
		type GenUIBlockInput
	} from '@svelte-genui/core';
	import { getGenUIContext, type GenUIMode, type GenUIThemeName } from '../context';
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
		allowCustom?: boolean;
		class?: string;
		style?: string;
	} = $props();

	const ctx = getGenUIContext();

	let activeTheme = $derived(theme ?? ctx?.theme ?? 'neutral');
	let activeMode = $derived(mode ?? ctx?.mode ?? 'auto');
	let isUnstyled = $derived(unstyled ?? ctx?.unstyled ?? false);
	let activeClasses = $derived({ ...(ctx?.classes ?? {}), ...(classes ?? {}) });
	let activeRegistry = $derived(registry ?? ctx?.registry ?? createDefaultRegistry());
	let activeAction = $derived(onAction ?? ctx?.onAction);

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
			<MarkdownBlock content={seg.content} />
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
