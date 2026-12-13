<script lang="ts">
	import type { CodeBlock, GenUIActionEvent } from '@svelte-genui/core';
	import type { GenUIClassSlots } from '../../registry';
	import Icon from '../Icon.svelte';

	let {
		block,
		onAction,
		classes = {}
	}: {
		block: CodeBlock;
		onAction?: (event: GenUIActionEvent) => void;
		classes?: GenUIClassSlots;
	} = $props();

	let copied = $state(false);

	async function copyCode() {
		if (typeof navigator === 'undefined' || !navigator.clipboard) return;
		try {
			await navigator.clipboard.writeText(block.code);
			copied = true;
			setTimeout(() => (copied = false), 1500);
		} catch {
			// Ignore clipboard errors
		}
	}
</script>

<section class="genui-code-box {classes.code ?? ''}">
	<header class="genui-code-bar">
		<div style="display: flex; align-items: center; gap: 0.45rem; min-width: 0;">
			<Icon name="code-bracket" size={14} />
			<span class="genui-card-title {classes.title ?? ''}" style="font-size: 11.5px;">
				{block.title ?? block.language ?? 'Code'}
			</span>
			{#if block.title && block.language}
				<span class="genui-badge {classes.badge ?? ''}">{block.language}</span>
			{/if}
		</div>

		<div style="display: flex; align-items: center; gap: 0.35rem;">
			<button
				type="button"
				class="genui-btn genui-btn-sm {classes.button ?? ''}"
				onclick={copyCode}
			>
				<Icon name={copied ? 'check' : 'clipboard'} size={12} />
				<span>{copied ? 'Copied' : 'Copy'}</span>
			</button>

			{#if block.runAction}
				<button
					type="button"
					class="genui-btn genui-btn-sm {classes.button ?? ''}"
					data-variant="primary"
					onclick={() =>
						onAction?.({
							action: block.runAction!.action,
							label: block.runAction!.label ?? 'Run',
							payload: block.runAction!.payload ?? { code: block.code },
							blockType: 'code_block'
						})}
				>
					<Icon name="play" size={12} />
					<span>{block.runAction.label ?? 'Run'}</span>
				</button>
			{/if}
		</div>
	</header>

	<pre class="genui-code-pre select-text"><code>{block.code}</code></pre>
</section>
