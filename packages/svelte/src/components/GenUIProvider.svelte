<script lang="ts">
	import type { Snippet } from 'svelte';
	import type { GenUIActionEvent } from '@svelte-genui/core';
	import { setGenUIContext, type GenUIMode, type GenUIThemeName } from '../context';
	import type { GenUIClassSlots, GenUIRegistry } from '../registry';

	let {
		theme = 'neutral',
		mode = 'auto',
		unstyled = false,
		classes,
		registry,
		onAction,
		children
	}: {
		theme?: GenUIThemeName;
		mode?: GenUIMode;
		unstyled?: boolean;
		classes?: GenUIClassSlots;
		registry?: GenUIRegistry;
		onAction?: (event: GenUIActionEvent) => void;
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
		}
	});
</script>

{@render children()}
