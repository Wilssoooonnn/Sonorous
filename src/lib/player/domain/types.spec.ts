import { describe, expect, it } from 'vitest';
import { AppError, createNotImplementedError } from './errors';
import { createInitialPlaybackSnapshot, isStaleGeneration } from './types';

describe('player domain foundation', () => {
	it('creates a clean idle snapshot with millisecond timestamps and zero generation', () => {
		const snapshot = createInitialPlaybackSnapshot(1_700_000_000_000);

		expect(snapshot.status).toBe('idle');
		expect(snapshot.generation).toBe(0);
		expect(snapshot.activeProvider).toBeNull();
		expect(snapshot.currentEntry).toBeNull();
		expect(snapshot.positionMs).toBe(0);
		expect(snapshot.durationMs).toBeNull();
		expect(snapshot.capabilities.canPlay).toBe(false);
		expect(snapshot.updatedAtMs).toBe(1_700_000_000_000);
	});

	it('identifies stale generation events accurately', () => {
		expect(isStaleGeneration(1, 2)).toBe(true);
		expect(isStaleGeneration(2, 2)).toBe(false);
		expect(isStaleGeneration(3, 2)).toBe(true);
	});

	it('represents unimplemented features explicitly instead of pretending success', () => {
		const error = createNotImplementedError('Spotify playback', 'spotify');
		expect(error.code).toBe('NOT_IMPLEMENTED');
		expect(error.provider).toBe('spotify');
		expect(error.recoverable).toBe(false);

		const appError = new AppError({
			code: 'PROVIDER_DISABLED',
			message: 'Spotify is disabled',
			provider: 'spotify'
		});
		expect(appError.toPlayerError()).toEqual({
			code: 'PROVIDER_DISABLED',
			message: 'Spotify is disabled',
			provider: 'spotify',
			recoverable: false
		});
	});
});
