<script lang="ts">
	import favicon from '#lib/assets/favicon.svg';
	import type { LayoutProps } from './$types';

	let { children }: LayoutProps = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<div class="app-shell">
	{@render children()}
</div>

<style>
	:global(:root) {
		--font-sans:
			system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;
		--font-mono:
			ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, 'Liberation Mono', monospace;

		--color-bg: #f8f9fb;
		--color-surface: #ffffff;
		--color-text: #111827;
		--color-text-muted: #4b5563;
		--color-border: #e5e7eb;
		--color-accent: #1d4ed8;
		--color-badge-bg: #eef2ff;
		--color-badge-text: #1e3a8a;

		--space-xs: 0.25rem;
		--space-sm: 0.5rem;
		--space-md: 1rem;
		--space-lg: 1.5rem;
		--space-xl: 2.5rem;

		--radius-sm: 0.375rem;
		--radius-md: 0.75rem;
		--max-width: 44rem;

		color-scheme: light dark;
	}

	@media (prefers-color-scheme: dark) {
		:global(:root) {
			--color-bg: #0f1115;
			--color-surface: #171a21;
			--color-text: #f3f4f6;
			--color-text-muted: #9ca3af;
			--color-border: #272c36;
			--color-accent: #60a5fa;
			--color-badge-bg: #1e293b;
			--color-badge-text: #bfdbfe;
		}
	}

	:global(*),
	:global(*::before),
	:global(*::after) {
		box-sizing: border-box;
	}

	:global(body) {
		margin: 0;
		min-height: 100dvh;
		font-family: var(--font-sans);
		line-height: 1.6;
		background-color: var(--color-bg);
		color: var(--color-text);
		-webkit-font-smoothing: antialiased;
	}

	:global(:focus-visible) {
		outline: 2px solid var(--color-accent);
		outline-offset: 2px;
	}

	.app-shell {
		min-height: 100dvh;
		display: flex;
		flex-direction: column;
	}
</style>
