import { describe, expect, it } from 'vitest';
import { GET } from './+server';

interface HealthPayload {
	status: string;
	service: string;
	timestamp: string;
	integrations: {
		localAudio: string;
		spotify: string;
		youtube: string;
	};
}

describe('GET /api/health', () => {
	it('returns 200 OK with Cache-Control: no-store and no secret or internal fields', async () => {
		const response = await GET({} as Parameters<typeof GET>[0]);

		expect(response.status).toBe(200);
		expect(response.headers.get('cache-control')).toBe('no-store');
		expect(response.headers.get('content-type')).toContain('application/json');

		const body = (await response.json()) as HealthPayload;
		expect(body.status).toBe('ok');
		expect(body.service).toBe('sonorous');
		expect(Number.isNaN(Date.parse(body.timestamp))).toBe(false);
		expect(body.integrations).toEqual({
			localAudio: 'not_implemented',
			spotify: 'not_checked',
			youtube: 'not_checked'
		});

		const serialized = JSON.stringify(body);
		expect(serialized).not.toContain('SESSION_SECRET');
		expect(serialized).not.toContain('TOKEN_ENCRYPTION_KEY');
		expect(serialized).not.toContain('SPOTIFY_CLIENT_SECRET');
		expect(serialized).not.toContain('YOUTUBE_API_KEY');
	});
});
