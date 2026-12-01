import { z } from 'zod';

export const LOG_LEVELS = ['debug', 'info', 'warn', 'error'] as const;
export type LogLevel = (typeof LOG_LEVELS)[number];

export interface ServerConfig {
	readonly appOrigin: string;
	readonly origin: string;
	readonly logLevel: LogLevel;
	readonly sessionDatabaseUrl: string;
	readonly sessionSecret: string | undefined;
	readonly tokenEncryptionKey: string | undefined;
	readonly spotify: {
		readonly enabled: boolean;
		readonly clientId: string | undefined;
		readonly clientSecret: string | undefined;
		readonly redirectUri: string | undefined;
	};
	readonly youtube: {
		readonly enabled: boolean;
		readonly apiKey: string | undefined;
	};
}

export interface ActiveSpotifyConfig {
	readonly clientId: string;
	readonly clientSecret: string;
	readonly redirectUri: string;
}

export interface ActiveYoutubeConfig {
	readonly apiKey: string;
}

/**
 * Structured configuration error that names problematic environment variables
 * without ever including raw input or secret values.
 */
export class EnvConfigError extends Error {
	readonly invalidVariables: readonly string[];

	constructor(invalidVariables: readonly string[], details: readonly string[]) {
		super(`Invalid server environment configuration: ${details.join('; ')}`);
		this.name = 'EnvConfigError';
		this.invalidVariables = invalidVariables;
	}
}

function trimOrUndefined(value: string | undefined): string | undefined {
	if (value === undefined) {
		return undefined;
	}
	const trimmed = value.trim();
	return trimmed.length === 0 ? undefined : trimmed;
}

function isValidHttpUrl(value: string): boolean {
	try {
		const parsed = new URL(value);
		return parsed.protocol === 'http:' || parsed.protocol === 'https:';
	} catch {
		return false;
	}
}

/**
 * Explicitly parses boolean environment strings.
 * Only "true" and "false" (case-sensitive) are accepted; empty/undefined uses defaultValue.
 * Importantly, "false" always evaluates to false.
 */
const envBooleanSchema = (defaultValue: boolean) =>
	z.preprocess(
		(raw) => {
			if (raw === undefined || raw === null) {
				return defaultValue;
			}
			if (typeof raw === 'boolean') {
				return raw;
			}
			if (typeof raw === 'string') {
				const trimmed = raw.trim();
				if (trimmed === '') {
					return defaultValue;
				}
				if (trimmed === 'true') {
					return true;
				}
				if (trimmed === 'false') {
					return false;
				}
			}
			return Symbol.for('invalid_env_boolean');
		},
		z.boolean({ error: 'must be "true" or "false"' })
	);

const optionalHttpUrlSchema = z.preprocess(
	(raw) => (typeof raw === 'string' ? trimOrUndefined(raw) : raw),
	z
		.string()
		.refine(isValidHttpUrl, { message: 'must be a valid http:// or https:// URL' })
		.optional()
);

const httpUrlWithDefaultSchema = (fallback: string) =>
	z.preprocess(
		(raw) => {
			if (typeof raw === 'string') {
				return trimOrUndefined(raw) ?? fallback;
			}
			return raw === undefined ? fallback : raw;
		},
		z.string().refine(isValidHttpUrl, { message: 'must be a valid http:// or https:// URL' })
	);

const optionalNonEmptyStringSchema = z.preprocess(
	(raw) => (typeof raw === 'string' ? trimOrUndefined(raw) : raw),
	z.string().min(1).optional()
);

const logLevelSchema = z.preprocess(
	(raw) => {
		if (typeof raw === 'string') {
			return trimOrUndefined(raw) ?? 'info';
		}
		return raw === undefined ? 'info' : raw;
	},
	z.enum(LOG_LEVELS, {
		error: `must be one of: ${LOG_LEVELS.join(', ')}`
	})
);

const rawServerEnvSchema = z
	.object({
		APP_ORIGIN: httpUrlWithDefaultSchema('http://127.0.0.1:5173'),
		ORIGIN: httpUrlWithDefaultSchema('http://127.0.0.1:5173'),
		SPOTIFY_ENABLED: envBooleanSchema(false),
		YOUTUBE_ENABLED: envBooleanSchema(false),
		SPOTIFY_CLIENT_ID: optionalNonEmptyStringSchema,
		SPOTIFY_CLIENT_SECRET: optionalNonEmptyStringSchema,
		SPOTIFY_REDIRECT_URI: optionalHttpUrlSchema,
		YOUTUBE_API_KEY: optionalNonEmptyStringSchema,
		SESSION_DATABASE_URL: z.preprocess(
			(raw) =>
				typeof raw === 'string'
					? (trimOrUndefined(raw) ?? 'file:./data/sonorous.db')
					: 'file:./data/sonorous.db',
			z.string().min(1, 'must not be empty')
		),
		SESSION_SECRET: optionalNonEmptyStringSchema,
		TOKEN_ENCRYPTION_KEY: optionalNonEmptyStringSchema,
		LOG_LEVEL: logLevelSchema
	})
	.superRefine((data, ctx) => {
		if (data.SPOTIFY_ENABLED) {
			if (!data.SPOTIFY_CLIENT_ID) {
				ctx.addIssue({
					code: 'custom',
					path: ['SPOTIFY_CLIENT_ID'],
					message: 'is required when SPOTIFY_ENABLED is true'
				});
			}
			if (!data.SPOTIFY_CLIENT_SECRET) {
				ctx.addIssue({
					code: 'custom',
					path: ['SPOTIFY_CLIENT_SECRET'],
					message: 'is required when SPOTIFY_ENABLED is true'
				});
			}
			if (!data.SPOTIFY_REDIRECT_URI) {
				ctx.addIssue({
					code: 'custom',
					path: ['SPOTIFY_REDIRECT_URI'],
					message: 'is required when SPOTIFY_ENABLED is true'
				});
			}
		}

		if (data.YOUTUBE_ENABLED && !data.YOUTUBE_API_KEY) {
			ctx.addIssue({
				code: 'custom',
				path: ['YOUTUBE_API_KEY'],
				message: 'is required when YOUTUBE_ENABLED is true'
			});
		}
	});

/**
 * Pure parser for server-only environment configuration.
 * - Never opens a database connection.
 * - Never requires provider credentials while providers are disabled.
 * - Never leaks secret values in thrown errors.
 */
export function parseServerEnv(source: Record<string, string | undefined>): ServerConfig {
	const result = rawServerEnvSchema.safeParse(source);

	if (!result.success) {
		const invalidVariables: string[] = [];
		const details: string[] = [];

		for (const issue of result.error.issues) {
			const varName = typeof issue.path[0] === 'string' ? issue.path[0] : 'SERVER_ENV';
			if (!invalidVariables.includes(varName)) {
				invalidVariables.push(varName);
			}
			// Only emit variable name and safe schema reason; never echo raw env values.
			details.push(`${varName} (${issue.message})`);
		}

		throw new EnvConfigError(invalidVariables, details);
	}

	const data = result.data;

	return Object.freeze({
		appOrigin: data.APP_ORIGIN,
		origin: data.ORIGIN,
		logLevel: data.LOG_LEVEL,
		sessionDatabaseUrl: data.SESSION_DATABASE_URL,
		sessionSecret: data.SESSION_SECRET,
		tokenEncryptionKey: data.TOKEN_ENCRYPTION_KEY,
		spotify: Object.freeze({
			enabled: data.SPOTIFY_ENABLED,
			clientId: data.SPOTIFY_CLIENT_ID,
			clientSecret: data.SPOTIFY_CLIENT_SECRET,
			redirectUri: data.SPOTIFY_REDIRECT_URI
		}),
		youtube: Object.freeze({
			enabled: data.YOUTUBE_ENABLED,
			apiKey: data.YOUTUBE_API_KEY
		})
	});
}

/**
 * Runtime guard for Spotify server features.
 * Call this only when executing a Spotify integration path at runtime.
 */
export function requireSpotifyRuntimeConfig(config: ServerConfig): ActiveSpotifyConfig {
	if (!config.spotify.enabled) {
		throw new EnvConfigError(
			['SPOTIFY_ENABLED'],
			['SPOTIFY_ENABLED (must be true to use Spotify)']
		);
	}

	const missing: string[] = [];
	if (!config.spotify.clientId) missing.push('SPOTIFY_CLIENT_ID');
	if (!config.spotify.clientSecret) missing.push('SPOTIFY_CLIENT_SECRET');
	if (!config.spotify.redirectUri) missing.push('SPOTIFY_REDIRECT_URI');

	if (missing.length > 0) {
		throw new EnvConfigError(
			missing,
			missing.map((name) => `${name} (is required when SPOTIFY_ENABLED is true)`)
		);
	}

	return Object.freeze({
		clientId: config.spotify.clientId!,
		clientSecret: config.spotify.clientSecret!,
		redirectUri: config.spotify.redirectUri!
	});
}

/**
 * Runtime guard for YouTube server features.
 * Call this only when executing a YouTube integration path at runtime.
 */
export function requireYoutubeRuntimeConfig(config: ServerConfig): ActiveYoutubeConfig {
	if (!config.youtube.enabled) {
		throw new EnvConfigError(
			['YOUTUBE_ENABLED'],
			['YOUTUBE_ENABLED (must be true to use YouTube)']
		);
	}

	if (!config.youtube.apiKey) {
		throw new EnvConfigError(
			['YOUTUBE_API_KEY'],
			['YOUTUBE_API_KEY (is required when YOUTUBE_ENABLED is true)']
		);
	}

	return Object.freeze({
		apiKey: config.youtube.apiKey
	});
}

export function getServerConfig(): ServerConfig {
	return parseServerEnv(process.env);
}
