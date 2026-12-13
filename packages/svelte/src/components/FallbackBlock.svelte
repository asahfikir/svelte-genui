<script lang="ts">
	import type { GenUIClassSlots } from '../registry';

	let {
		raw,
		reason,
		classes = {}
	}: {
		raw: string;
		reason: string;
		classes?: GenUIClassSlots;
	} = $props();
</script>

<section class="genui-code-box {classes.code ?? ''}">
	<header class="genui-code-bar">
		<span class="genui-subtitle" style="margin: 0;">GenUI fallback ({reason})</span>
	</header>
	<pre class="genui-code-pre select-text"><code>{raw}</code></pre>
</section>
