import { parsePublicConfig } from '#lib/config/public.ts';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = () => {
	const publicConfig = parsePublicConfig(process.env);

	return {
		appName: publicConfig.appName
	};
};
