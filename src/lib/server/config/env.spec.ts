import { describe, expect, it } from 'vitest';
import {
	EnvConfigError,
	parseServerEnv,
	requireSpotifyRuntimeConfig,
	requireYoutubeRuntimeConfig
} from './env';

describe('parseServerEnv', () => {
	it('works with empty/default environment and no provider credentials', () => {
		const config = parseServerEnv({});

		expect(config.appOrigin).toBe('http://127.0.0.1:5173');
		expect(config.origin).toBe('http://127.0.0.1:5173');
		expect(config.logLevel).toBe('info');
		expect(config.sessionDatabaseUrl).toBe('file:./data/sonorous.db');
		expect(config.sessionSecret).toBeUndefined();
		expect(config.tokenEncryptionKey).toBeUndefined();
		expect(config.spotify.enabled).toBe(false);
		expect(config.youtube.enabled).toBe(false);
	});

	it('parses string "false" as boolean false and rejects invalid boolean strings', () => {
		const config = parseServerEnv({
			SPOTIFY_ENABLED: 'false',
			YOUTUBE_ENABLED: 'false'
		});

		expect(config.spotify.enabled).toBe(false);
		expect(config.youtube.enabled).toBe(false);

		expect(() =>
			parseServerEnv({
				SPOTIFY_ENABLED: 'yes'
			})
		).toThrow(EnvConfigError);
	});

	it('fails safely when Spotify is enabled without required credentials', () => {
		let caught: unknown;
		try {
			parseServerEnv({
				SPOTIFY_ENABLED: 'true'
			});
		} catch (error) {
			caught = error;
		}

		expect(caught).toBeInstanceOf(EnvConfigError);
		const envError = caught as EnvConfigError;
		expect(envError.invalidVariables).toEqual(
			expect.arrayContaining(['SPOTIFY_CLIENT_ID', 'SPOTIFY_CLIENT_SECRET', 'SPOTIFY_REDIRECT_URI'])
		);
		expect(envError.message).toContain('SPOTIFY_CLIENT_ID');
		expect(envError.message).toContain('SPOTIFY_CLIENT_SECRET');
		expect(envError.message).toContain('SPOTIFY_REDIRECT_URI');
	});

	it('fails safely when YouTube is enabled without YOUTUBE_API_KEY', () => {
		let caught: unknown;
		try {
			parseServerEnv({
				YOUTUBE_ENABLED: 'true'
			});
		} catch (error) {
			caught = error;
		}

		expect(caught).toBeInstanceOf(EnvConfigError);
		const envError = caught as EnvConfigError;
		expect(envError.invalidVariables).toContain('YOUTUBE_API_KEY');
		expect(envError.message).toContain('YOUTUBE_API_KEY');
	});

	it('never leaks secret values in configuration error messages', () => {
		const canarySecret = 'canary-secret-do-not-leak-9f8e7d6c';
		const canaryTokenKey = 'canary-token-key-do-not-leak-1a2b3c';
		const canaryYoutubeKey = 'canary-youtube-key-do-not-leak-4d5e6f';

		let caught: unknown;
		try {
			parseServerEnv({
				APP_ORIGIN: 'not-a-valid-url',
				SPOTIFY_ENABLED: 'true',
				SPOTIFY_CLIENT_SECRET: canarySecret,
				SESSION_SECRET: canarySecret,
				TOKEN_ENCRYPTION_KEY: canaryTokenKey,
				YOUTUBE_API_KEY: canaryYoutubeKey,
				LOG_LEVEL: 'verbose'
			});
		} catch (error) {
			caught = error;
		}

		expect(caught).toBeInstanceOf(EnvConfigError);
		const envError = caught as EnvConfigError;
		expect(envError.message).toContain('APP_ORIGIN');
		expect(envError.message).toContain('LOG_LEVEL');
		expect(envError.message).not.toContain(canarySecret);
		expect(envError.message).not.toContain(canaryTokenKey);
		expect(envError.message).not.toContain(canaryYoutubeKey);
		expect(envError.message).not.toContain('not-a-valid-url');
		expect(envError.message).not.toContain('verbose');
	});

	it('enforces runtime provider guards when providers are disabled or enabled', () => {
		const disabledConfig = parseServerEnv({});
		expect(() => requireSpotifyRuntimeConfig(disabledConfig)).toThrow(EnvConfigError);
		expect(() => requireYoutubeRuntimeConfig(disabledConfig)).toThrow(EnvConfigError);

		const enabledConfig = parseServerEnv({
			SPOTIFY_ENABLED: 'true',
			SPOTIFY_CLIENT_ID: 'client-id',
			SPOTIFY_CLIENT_SECRET: 'client-secret',
			SPOTIFY_REDIRECT_URI: 'http://127.0.0.1:5173/api/auth/spotify/callback',
			YOUTUBE_ENABLED: 'true',
			YOUTUBE_API_KEY: 'yt-key'
		});

		expect(requireSpotifyRuntimeConfig(enabledConfig)).toEqual({
			clientId: 'client-id',
			clientSecret: 'client-secret',
			redirectUri: 'http://127.0.0.1:5173/api/auth/spotify/callback'
		});
		expect(requireYoutubeRuntimeConfig(enabledConfig)).toEqual({
			apiKey: 'yt-key'
		});
	});
});
