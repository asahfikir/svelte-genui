<script lang="ts">
	import {
		GenUIRenderer,
		buildSystemPrompt,
		type GenUIActionEvent,
		type GenUIBlockInput,
		type GenUIMode,
		type GenUIThemeName
	} from 'svelte-genui';
	import { PLAYGROUND_DEMOS } from '$lib/demos';

	let selectedDemoId = $state(PLAYGROUND_DEMOS[0].id);
	let theme = $state<GenUIThemeName>('parchment');
	let mode = $state<GenUIMode>('light');
	let unstyled = $state(false);
	let accentColor = $state('#d97706');
	let dataColor = $state('#0f766e');
	let radiusPx = $state(12);
	let fontScale = $state(100);
	let activeTab = $state<'preview' | 'editor' | 'prompt' | 'actions'>('preview');

	let rawEditorText = $state('');
	let streamedOutput = $state<string | null>(null);
	let streamTimer: ReturnType<typeof setInterval> | null = null;
	let actionLog = $state<Array<{ at: string; ev: GenUIActionEvent }>>([]);
	let copiedPrompt = $state(false);

	let activeDemo = $derived(
		PLAYGROUND_DEMOS.find((d) => d.id === selectedDemoId) ?? PLAYGROUND_DEMOS[0]
	);

	function selectDemo(id: string) {
		stopStream();
		selectedDemoId = id;
		const demo = PLAYGROUND_DEMOS.find((d) => d.id === id);
		if (!demo) return;
		rawEditorText =
			typeof demo.content === 'string' ? demo.content : JSON.stringify(demo.content, null, 2);
		theme = demo.recommendedTheme;
		mode = demo.recommendedTheme === 'glass-slate' ? 'dark' : 'light';
		accentColor =
			demo.recommendedTheme === 'glass-slate'
				? '#e8b974'
				: demo.recommendedTheme === 'parchment'
					? '#d97706'
					: '#2563eb';
		dataColor =
			demo.recommendedTheme === 'glass-slate'
				? '#58bdf8'
				: demo.recommendedTheme === 'parchment'
					? '#0f766e'
					: '#0d9488';
	}

	// Initialize first demo
	$effect(() => {
		if (!rawEditorText) {
			rawEditorText =
				typeof activeDemo.content === 'string'
					? activeDemo.content
					: JSON.stringify(activeDemo.content, null, 2);
		}
	});

	function stopStream() {
		if (streamTimer) {
			clearInterval(streamTimer);
			streamTimer = null;
		}
		streamedOutput = null;
	}

	function startStream() {
		stopStream();
		activeTab = 'preview';
		const source = rawEditorText;
		let cursor = 0;
		streamedOutput = '';
		streamTimer = setInterval(() => {
			cursor += Math.max(18, Math.ceil(source.length / 45));
			if (cursor >= source.length) {
				streamedOutput = null;
				if (streamTimer) clearInterval(streamTimer);
				streamTimer = null;
			} else {
				streamedOutput = source.slice(0, cursor);
			}
		}, 45);
	}

	function handleAction(ev: GenUIActionEvent) {
		const at = new Date().toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit'
		});
		actionLog = [{ at, ev }, ...actionLog].slice(0, 20);
	}

	let renderedContent = $derived.by<string | GenUIBlockInput[]>(() => {
		if (streamedOutput !== null) return streamedOutput;
		return rawEditorText;
	});

	let canvasClasses = $derived.by(() => {
		if (theme === 'parchment') return 'bg-[#f4efe4] text-[#2c2219] border-[#dfd3be]';
		if (theme === 'glass-slate') return 'bg-[#070e18] text-[#edf2f8] border-slate-700/60';
		if (mode === 'dark') return 'bg-slate-950 text-slate-100 border-slate-800';
		return 'bg-slate-50 text-slate-900 border-slate-200';
	});

	let customStyle = $derived(
		`--genui-accent: ${accentColor}; --genui-data: ${dataColor}; --genui-data-soft: color-mix(in srgb, ${dataColor} 16%, transparent); --genui-radius: ${radiusPx}px; --genui-font-scale: ${(fontScale / 100).toFixed(2)};`
	);

	let generatedPrompt = $derived(buildSystemPrompt());

	async function copyPrompt() {
		if (typeof navigator === 'undefined' || !navigator.clipboard) return;
		await navigator.clipboard.writeText(generatedPrompt);
		copiedPrompt = true;
		setTimeout(() => (copiedPrompt = false), 1500);
	}
</script>

<div class="min-h-screen bg-slate-950 text-slate-100">
	<header class="border-b border-slate-800 bg-slate-900/80 px-5 py-3 backdrop-blur">
		<div class="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3">
			<div>
				<h1 class="text-base font-bold tracking-tight text-white">svelte-genui Studio</h1>
				<p class="text-xs text-slate-400">
					Theme-agnostic Generative UI for Svelte 5 · Neutral, Parchment, Glass Slate, and shadcn Bridge
				</p>
			</div>

			<div class="flex flex-wrap items-center gap-2">
				<button
					type="button"
					onclick={streamedOutput !== null ? stopStream : startStream}
					class="rounded-lg bg-amber-500 px-3 py-1.5 text-xs font-semibold text-slate-950 hover:bg-amber-400"
				>
					{streamedOutput !== null ? 'Stop Stream' : 'Simulate Streaming'}
				</button>
			</div>
		</div>
	</header>

	<main class="mx-auto grid max-w-7xl grid-cols-1 gap-5 p-5 lg:grid-cols-[290px_1fr]">
		<!-- Left Controls Sidebar -->
		<aside class="space-y-4">
			<section class="rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
				<h2 class="mb-2.5 text-xs font-semibold uppercase tracking-wider text-slate-400">
					Demo Presets
				</h2>
				<div class="space-y-1.5">
					{#each PLAYGROUND_DEMOS as demo (demo.id)}
						<button
							type="button"
							onclick={() => selectDemo(demo.id)}
							class="w-full rounded-lg border px-2.5 py-2 text-left text-xs transition {selectedDemoId === demo.id
								? 'border-amber-400/60 bg-amber-500/12 text-amber-200'
								: 'border-slate-800 bg-slate-950/50 text-slate-300 hover:border-slate-700'}"
						>
							<div class="font-semibold">{demo.label}</div>
							<div class="mt-0.5 line-clamp-2 text-[11px] text-slate-400">{demo.description}</div>
						</button>
					{/each}
				</div>
			</section>

			<section class="space-y-3 rounded-xl border border-slate-800 bg-slate-900/70 p-3.5">
				<h2 class="text-xs font-semibold uppercase tracking-wider text-slate-400">
					Theme & Token Dials
				</h2>

				<div>
					<label for="theme-sel" class="mb-1 block text-[11px] text-slate-400">Preset Theme</label>
					<select
						id="theme-sel"
						bind:value={theme}
						class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
					>
						<option value="parchment">Parchment (Warm Editorial)</option>
						<option value="glass-slate">Glass Slate (High Hrothgar)</option>
						<option value="neutral">Neutral (Standard App)</option>
						<option value="shadcn">shadcn Bridge</option>
					</select>
				</div>

				{#if theme === 'neutral'}
					<div>
						<label for="mode-sel" class="mb-1 block text-[11px] text-slate-400">Neutral Mode</label>
						<select
							id="mode-sel"
							bind:value={mode}
							class="w-full rounded-lg border border-slate-700 bg-slate-950 px-2.5 py-1.5 text-xs text-slate-100"
						>
							<option value="light">Light</option>
							<option value="dark">Dark</option>
							<option value="auto">System Auto</option>
						</select>
					</div>
				{/if}

				<div class="grid grid-cols-2 gap-2.5">
					<div>
						<label for="accent-inp" class="mb-1 block text-[11px] text-slate-400">UI Accent</label>
						<input
							id="accent-inp"
							type="color"
							bind:value={accentColor}
							class="h-8 w-full cursor-pointer rounded border border-slate-700 bg-slate-950 p-0.5"
						/>
					</div>
					<div>
						<label for="data-inp" class="mb-1 block text-[11px] text-slate-400">Chart Data</label>
						<input
							id="data-inp"
							type="color"
							bind:value={dataColor}
							class="h-8 w-full cursor-pointer rounded border border-slate-700 bg-slate-950 p-0.5"
						/>
					</div>
				</div>

				<div>
					<label for="radius-inp" class="mb-1 block text-[11px] text-slate-400">
						Radius ({radiusPx}px)
					</label>
					<input
						id="radius-inp"
						type="range"
						min="0"
						max="20"
						bind:value={radiusPx}
						class="w-full accent-amber-400"
					/>
				</div>

				<div>
					<label for="scale-inp" class="mb-1 block text-[11px] text-slate-400">
						Font Scale ({fontScale}%)
					</label>
					<input
						id="scale-inp"
						type="range"
						min="90"
						max="115"
						bind:value={fontScale}
						class="w-full accent-amber-400"
					/>
				</div>

				<label class="flex items-center gap-2 pt-1 text-xs text-slate-300">
					<input type="checkbox" bind:checked={unstyled} class="accent-amber-400" />
					Headless Unstyled Mode
				</label>
			</section>
		</aside>

		<!-- Main Workspace -->
		<section class="flex min-w-0 flex-col gap-3">
			<div class="flex flex-wrap items-center justify-between gap-2">
				<div class="flex gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 p-1">
					{#each [
						{ id: 'preview', label: 'Live Preview' },
						{ id: 'editor', label: 'Raw Input Editor' },
						{ id: 'prompt', label: 'System Prompt' },
						{ id: 'actions', label: `Action Log (${actionLog.length})` }
					] as tab (tab.id)}
						<button
							type="button"
							onclick={() => (activeTab = tab.id as typeof activeTab)}
							class="rounded-lg px-3 py-1.5 text-xs font-medium transition {activeTab === tab.id
								? 'bg-slate-800 text-white'
								: 'text-slate-400 hover:text-slate-200'}"
						>
							{tab.label}
						</button>
					{/each}
				</div>
			</div>

			{#if activeTab === 'preview'}
				<div class="rounded-2xl border p-5 transition-colors {canvasClasses}">
					<GenUIRenderer
						content={renderedContent}
						{theme}
						{mode}
						{unstyled}
						style={customStyle}
						onAction={handleAction}
					/>
				</div>
			{:else if activeTab === 'editor'}
				<div class="rounded-2xl border border-slate-800 bg-slate-900 p-4">
					<p class="mb-2 text-xs text-slate-400">
						Edit hybrid Markdown + <code>```genui</code> blocks or JSON arrays directly:
					</p>
					<textarea
						bind:value={rawEditorText}
						rows={22}
						class="w-full rounded-xl border border-slate-700 bg-slate-950 p-3 font-mono text-xs text-slate-100 focus:border-amber-400 focus:outline-none"
					></textarea>
				</div>
			{:else if activeTab === 'prompt'}
				<div class="rounded-2xl border border-slate-800 bg-slate-900 p-4">
					<div class="mb-2 flex items-center justify-between">
						<span class="text-xs text-slate-300">
							Generated by <code>buildSystemPrompt()</code> — ready for Hermes or any LLM agent
						</span>
						<button
							type="button"
							onclick={copyPrompt}
							class="rounded-lg border border-slate-700 bg-slate-800 px-3 py-1 text-xs font-medium text-slate-100 hover:border-amber-400/50"
						>
							{copiedPrompt ? 'Copied!' : 'Copy Prompt'}
						</button>
					</div>
					<pre class="max-h-[540px] overflow-auto rounded-xl border border-slate-800 bg-slate-950 p-3.5 text-xs leading-relaxed text-slate-300">{generatedPrompt}</pre>
				</div>
			{:else}
				<div class="rounded-2xl border border-slate-800 bg-slate-900 p-4">
					{#if actionLog.length === 0}
						<p class="text-xs text-slate-400">
							Interact with table rows, code Run buttons, or Action Bars in Live Preview to inspect emitted <code>onAction</code> payloads.
						</p>
					{:else}
						<div class="space-y-2">
							{#each actionLog as entry, idx (idx)}
								<div class="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs">
									<div class="flex items-center justify-between text-slate-400">
										<span class="font-semibold text-amber-300">
											{entry.ev.blockType} → {entry.ev.action}
										</span>
										<span class="tabular-nums">{entry.at}</span>
									</div>
									<pre class="mt-1.5 overflow-x-auto text-[11px] text-slate-300">{JSON.stringify(entry.ev, null, 2)}</pre>
								</div>
							{/each}
						</div>
					{/if}
				</div>
			{/if}
		</section>
	</main>
</div>
