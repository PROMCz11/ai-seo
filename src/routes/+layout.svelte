<script>
	import favicon from '$lib/assets/favicon.svg';
	import '../global.css';
    import { ProgressBar } from "@prgm/sveltekit-progress-bar";

	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<ProgressBar color="#a1a1a1" />

{@render children()}
