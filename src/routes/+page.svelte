<script lang="ts">
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();
</script>

<svelte:head>
	<title>{data.appName} — Web Music Player</title>
	<meta
		name="description"
		content="{data.appName} is a clean, lightweight, high-performance web music player foundation."
	/>
</svelte:head>

<main class="container">
	<header class="hero">
		<p class="eyebrow">Project Foundation</p>
		<h1>{data.appName}</h1>
		<p class="lead">
			Aplikasi pemutar musik berbasis web dengan antarmuka bersih, performa tinggi, dan penggunaan
			resource rendah.
		</p>
	</header>

	<section class="card" aria-labelledby="status-heading">
		<h2 id="status-heading">Status Integrasi Musik</h2>
		<p>
			Integrasi pemutar musik belum diaktifkan pada tahap fondasi ini. Aplikasi saat ini hanya
			menyediakan kerangka kerja, kontrak domain player, konfigurasi environment, dan pemeriksaan
			kesehatan dasar.
		</p>

		<dl class="status-list">
			<div class="status-row">
				<dt>Audio Lokal</dt>
				<dd>Belum diimplementasikan</dd>
			</div>
			<div class="status-row">
				<dt>Spotify</dt>
				<dd>Belum diaktifkan</dd>
			</div>
			<div class="status-row">
				<dt>YouTube</dt>
				<dd>Belum diaktifkan</dd>
			</div>
		</dl>
	</section>

	<footer class="footer">
		<p>
			Health endpoint tersedia di <code>/api/health</code>.
		</p>
	</footer>
</main>

<style>
	.container {
		width: 100%;
		max-width: var(--max-width);
		margin: 0 auto;
		padding: var(--space-xl) var(--space-lg);
		display: flex;
		flex-direction: column;
		gap: var(--space-lg);
	}

	.hero {
		display: flex;
		flex-direction: column;
		gap: var(--space-sm);
	}

	.eyebrow {
		margin: 0;
		align-self: flex-start;
		padding: var(--space-xs) var(--space-sm);
		border-radius: var(--radius-sm);
		background-color: var(--color-badge-bg);
		color: var(--color-badge-text);
		font-size: 0.75rem;
		font-weight: 600;
		letter-spacing: 0.04em;
		text-transform: uppercase;
	}

	h1 {
		margin: 0;
		font-size: clamp(2rem, 4vw, 2.75rem);
		line-height: 1.15;
		letter-spacing: -0.02em;
	}

	.lead {
		margin: 0;
		font-size: 1.0625rem;
		color: var(--color-text-muted);
	}

	.card {
		background-color: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius-md);
		padding: var(--space-lg);
	}

	.card h2 {
		margin: 0 0 var(--space-sm);
		font-size: 1.125rem;
	}

	.card p {
		margin: 0 0 var(--space-md);
		color: var(--color-text-muted);
	}

	.status-list {
		margin: 0;
		display: grid;
		gap: var(--space-sm);
	}

	.status-row {
		display: flex;
		justify-content: space-between;
		align-items: baseline;
		gap: var(--space-md);
		padding-top: var(--space-sm);
		border-top: 1px solid var(--color-border);
	}

	dt {
		font-weight: 600;
	}

	dd {
		margin: 0;
		color: var(--color-text-muted);
		text-align: right;
	}

	.footer {
		font-size: 0.875rem;
		color: var(--color-text-muted);
	}

	.footer p {
		margin: 0;
	}

	code {
		font-family: var(--font-mono);
		font-size: 0.875em;
	}

	@media (max-width: 480px) {
		.container {
			padding: var(--space-lg) var(--space-md);
		}

		.status-row {
			flex-direction: column;
			gap: var(--space-xs);
		}

		dd {
			text-align: left;
		}
	}
</style>
