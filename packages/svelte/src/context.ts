import { getContext, setContext } from 'svelte';
import type { GenUIActionEvent } from '@svelte-genui/core';
import type { GenUIClassSlots, GenUIRegistry } from './registry';

const CONTEXT_KEY = Symbol('svelte-genui-context');

export type GenUIThemeName = 'neutral' | 'parchment' | 'glass-slate' | 'shadcn' | string;
export type GenUIMode = 'auto' | 'light' | 'dark';

export interface GenUIContextValue {
	theme?: GenUIThemeName;
	mode?: GenUIMode;
	unstyled?: boolean;
	classes?: GenUIClassSlots;
	registry?: GenUIRegistry;
	onAction?: (event: GenUIActionEvent) => void;
}

export function setGenUIContext(value: GenUIContextValue): void {
	setContext(CONTEXT_KEY, value);
}

export function getGenUIContext(): GenUIContextValue | undefined {
	return getContext<GenUIContextValue | undefined>(CONTEXT_KEY);
}
