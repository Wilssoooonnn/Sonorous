import { describe, expect, it } from 'vitest';
import { parsePublicConfig } from './public';

describe('parsePublicConfig', () => {
	it('falls back to Sonorous when PUBLIC_APP_NAME is omitted or blank', () => {
		expect(parsePublicConfig({}).appName).toBe('Sonorous');
		expect(parsePublicConfig({ PUBLIC_APP_NAME: '   ' }).appName).toBe('Sonorous');
	});

	it('uses trimmed PUBLIC_APP_NAME when provided', () => {
		expect(parsePublicConfig({ PUBLIC_APP_NAME: '  Sonorous Dev  ' }).appName).toBe('Sonorous Dev');
	});
});
