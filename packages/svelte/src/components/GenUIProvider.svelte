<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { AllowImagesPolicy, GenUIActionEvent } from '@svelte-genui/core';
	import {
		setGenUIContext,
		type GenUIMarkdownComponent,
		type GenUIMarkdownRenderer,
		type GenUIMode,
		type GenUIThemeName
	} from '../context';
	import type { GenUIClassSlots, GenUIRegistry } from '../registry';

	let {
		theme = 'neutral',
		mode = 'auto',
		unstyled = false,
		classes,
		registry,
		onAction,
		renderMarkdown,
		markdownComponent,
		allowImages = false,
		children
	}: {
		theme?: GenUIThemeName;
		mode?: GenUIMode;
		unstyled?: boolean;
		classes?: GenUIClassSlots;
		registry?: GenUIRegistry;
		onAction?: (event: GenUIActionEvent) => void;
		renderMarkdown?: GenUIMarkdownRenderer;
		markdownComponent?: GenUIMarkdownComponent;
		allowImages?: AllowImagesPolicy;
		children: Snippet;
	} = $props();

	setGenUIContext({
		get theme() {
			return theme;
		},
		get mode() {
			return mode;
		},
		get unstyled() {
			return unstyled;
		},
		get classes() {
			return classes;
		},
		get registry() {
			return registry;
		},
		get onAction() {
			return onAction;
		},
		get renderMarkdown() {
			return renderMarkdown;
		},
		get markdownComponent() {
			return markdownComponent;
		},
		get allowImages() {
			return allowImages;
		}
	});
</script>

{@render children()}
