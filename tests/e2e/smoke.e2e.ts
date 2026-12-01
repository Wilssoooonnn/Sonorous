import { expect, test } from '@playwright/test';

test('renders Sonorous foundation page without runtime errors', async ({ page }) => {
	const pageErrors: string[] = [];
	page.on('pageerror', (error) => {
		pageErrors.push(error.message);
	});

	await page.goto('/');

	await expect(page).toHaveTitle(/Sonorous/);
	await expect(page.getByRole('heading', { level: 1, name: 'Sonorous' })).toBeVisible();
	await expect(page.getByText(/Integrasi pemutar musik belum diaktifkan/i)).toBeVisible();
	expect(pageErrors).toEqual([]);
});

test('serves /api/health with status ok and Cache-Control: no-store', async ({ request }) => {
	const response = await request.get('/api/health');

	expect(response.status()).toBe(200);
	expect(response.headers()['cache-control']).toBe('no-store');

	const payload = (await response.json()) as {
		status: string;
		service: string;
		integrations: Record<string, string>;
	};
	expect(payload.status).toBe('ok');
	expect(payload.service).toBe('sonorous');
	expect(payload.integrations.localAudio).toBe('not_implemented');
});
