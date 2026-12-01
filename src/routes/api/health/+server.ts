import { json } from '@sveltejs/kit';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = () => {
	return json(
		{
			status: 'ok',
			service: 'sonorous',
			timestamp: new Date().toISOString(),
			integrations: {
				localAudio: 'not_implemented',
				spotify: 'not_checked',
				youtube: 'not_checked'
			}
		},
		{
			status: 200,
			headers: {
				'Cache-Control': 'no-store'
			}
		}
	);
};
