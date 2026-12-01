import type { ProviderId } from './types';

export type AppErrorCode =
	| 'NOT_IMPLEMENTED'
	| 'PROVIDER_DISABLED'
	| 'UNSUPPORTED_CAPABILITY'
	| 'LOAD_FAILED'
	| 'PLAYBACK_FAILED'
	| 'AUTH_REQUIRED'
	| 'NETWORK_ERROR'
	| 'STORAGE_ERROR'
	| 'VALIDATION_ERROR'
	| 'INVALID_STATE';

export interface PlayerError {
	readonly code: AppErrorCode;
	readonly message: string;
	readonly provider?: ProviderId;
	readonly recoverable: boolean;
}

/**
 * Structured application error safe for domain and boundary propagation.
 * Never store secrets or raw credential strings in message or cause.
 */
export class AppError extends Error {
	readonly code: AppErrorCode;
	readonly provider?: ProviderId;
	readonly recoverable: boolean;

	constructor(options: {
		code: AppErrorCode;
		message: string;
		provider?: ProviderId;
		recoverable?: boolean;
		cause?: unknown;
	}) {
		super(options.message, options.cause !== undefined ? { cause: options.cause } : undefined);
		this.name = 'AppError';
		this.code = options.code;
		this.provider = options.provider;
		this.recoverable = options.recoverable ?? false;
	}

	toPlayerError(): PlayerError {
		return {
			code: this.code,
			message: this.message,
			...(this.provider !== undefined ? { provider: this.provider } : {}),
			recoverable: this.recoverable
		};
	}
}

/**
 * Explicit helper for contracts whose runtime implementation is deferred to a later phase.
 */
export function createNotImplementedError(feature: string, provider?: ProviderId): PlayerError {
	return {
		code: 'NOT_IMPLEMENTED',
		message: `${feature} is not implemented yet.`,
		...(provider !== undefined ? { provider } : {}),
		recoverable: false
	};
}
