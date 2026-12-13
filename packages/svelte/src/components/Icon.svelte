<script lang="ts">
	import { HEROICON_PATHS, type HeroiconName } from '../icons';

	let {
		name,
		size = 16,
		class: className = ''
	}: {
		name: HeroiconName;
		size?: number;
		class?: string;
	} = $props();
</script>

<svg
	xmlns="http://www.w3.org/2000/svg"
	viewBox="0 0 24 24"
	fill="none"
	stroke="currentColor"
	stroke-width="1.8"
	stroke-linecap="round"
	stroke-linejoin="round"
	width={size}
	height={size}
	aria-hidden="true"
	class="genui-icon {className}"
>
	<path d={HEROICON_PATHS[name]} />
</svg>
