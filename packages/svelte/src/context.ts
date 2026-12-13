import { getContext, setContext, type Component } from 'svelte';
import type { AllowImagesPolicy, GenUIActionEvent } from '@svelte-genui/core';
import type { GenUIClassSlots, GenUIRegistry } from './registry';

const CONTEXT_KEY = Symbol('svelte-genui-context');

export type GenUIThemeName = 'neutral' | 'parchment' | 'glass-slate' | 'shadcn' | string;
export type GenUIMode = 'auto' | 'light' | 'dark';
export type GenUIMarkdownRenderer = (source: string) => string;
export type GenUIMarkdownComponent = Component<{ content: string; class?: string }>;

export interface GenUIContextValue {
	theme?: GenUIThemeName;
	mode?: GenUIMode;
	unstyled?: boolean;
	classes?: GenUIClassSlots;
	registry?: GenUIRegistry;
	onAction?: (event: GenUIActionEvent) => void;
	renderMarkdown?: GenUIMarkdownRenderer;
	markdownComponent?: GenUIMarkdownComponent;
	allowImages?: AllowImagesPolicy;
}

export function setGenUIContext(value: GenUIContextValue): void {
	setContext(CONTEXT_KEY, value);
}

export function getGenUIContext(): GenUIContextValue | undefined {
	return getContext<GenUIContextValue | undefined>(CONTEXT_KEY);
}
