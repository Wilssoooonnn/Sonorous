import type { PlayerError } from './errors';

/**
 * Supported audio source providers.
 * Foundation status: contracts only; adapters are implemented in later phases.
 */
export const PROVIDER_IDS = ['local', 'spotify', 'youtube'] as const;
export type ProviderId = (typeof PROVIDER_IDS)[number];

/**
 * Duration and playback timestamps are always represented in milliseconds.
 */
export type Milliseconds = number;

/**
 * Monotonically increasing identifier for playback requests/loads.
 * Used to discard stale asynchronous events emitted by previous loads or inactive adapters.
 */
export type PlaybackGeneration = number;

/**
 * Distinct identifier for a queue entry so the same track can appear multiple times in a queue.
 */
export type QueueEntryId = string;

export interface TrackRef {
	/** Application-level track identifier, distinct from QueueEntry.entryId. */
	readonly id: string;
	readonly provider: ProviderId;
	/** Provider-native identifier (e.g., local file hash/key, Spotify URI/ID, YouTube video ID). */
	readonly providerTrackId: string;
	readonly title: string;
	readonly artist: string;
	readonly album?: string;
	readonly durationMs: Milliseconds | null;
	readonly artworkUrl?: string | null;
}

export interface QueueEntry {
	/** Unique identifier for this queue slot; always distinct from track.id. */
	readonly entryId: QueueEntryId;
	readonly track: TrackRef;
	readonly addedAtMs: Milliseconds;
}

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'ended' | 'error';

/**
 * Explicit per-provider playback capabilities.
 * Capabilities are never assumed identical across local, Spotify, and YouTube providers.
 */
export interface PlayerCapabilities {
	readonly canPlay: boolean;
	readonly canPause: boolean;
	readonly canSeek: boolean;
	readonly canSetVolume: boolean;
	readonly canSetPlaybackRate: boolean;
	readonly supportsBackgroundPlayback: boolean;
	readonly requiresUserGesture: boolean;
}

export interface PlaybackSnapshot {
	readonly status: PlaybackStatus;
	readonly generation: PlaybackGeneration;
	readonly activeProvider: ProviderId | null;
	readonly currentEntry: QueueEntry | null;
	readonly positionMs: Milliseconds;
	readonly durationMs: Milliseconds | null;
	/** Normalized volume between 0 and 1. */
	readonly volume: number;
	readonly muted: boolean;
	readonly capabilities: PlayerCapabilities;
	readonly error: PlayerError | null;
	readonly updatedAtMs: Milliseconds;
}

export type PlayerEvent =
	| {
			readonly type: 'state_changed';
			readonly generation: PlaybackGeneration;
			readonly status: PlaybackStatus;
			readonly positionMs: Milliseconds;
			readonly durationMs: Milliseconds | null;
	  }
	| {
			readonly type: 'ended';
			readonly generation: PlaybackGeneration;
			readonly entryId: QueueEntryId;
	  }
	| {
			readonly type: 'error';
			readonly generation: PlaybackGeneration;
			readonly error: PlayerError;
	  };

export type Unsubscribe = () => void;

/**
 * Provider adapter contract.
 * - Adapters own browser/SDK lifecycle via initialize, load, play, pause, and dispose.
 * - Subscriptions must return an unsubscribe function for deterministic cleanup.
 * - Only one adapter should be active at a time (enforced by player/application).
 */
export interface PlayerAdapter {
	readonly provider: ProviderId;
	readonly capabilities: PlayerCapabilities;
	initialize(): Promise<void>;
	load(entry: QueueEntry, generation: PlaybackGeneration): Promise<void>;
	play(generation: PlaybackGeneration): Promise<void>;
	pause(generation: PlaybackGeneration): Promise<void>;
	seek?(positionMs: Milliseconds, generation: PlaybackGeneration): Promise<void>;
	setVolume?(volume: number): Promise<void>;
	subscribe(listener: (event: PlayerEvent) => void): Unsubscribe;
	dispose(): Promise<void>;
}

export function createIdleCapabilities(): PlayerCapabilities {
	return Object.freeze({
		canPlay: false,
		canPause: false,
		canSeek: false,
		canSetVolume: false,
		canSetPlaybackRate: false,
		supportsBackgroundPlayback: false,
		requiresUserGesture: true
	});
}

export function createInitialPlaybackSnapshot(nowMs: Milliseconds = 0): PlaybackSnapshot {
	return Object.freeze({
		status: 'idle',
		generation: 0,
		activeProvider: null,
		currentEntry: null,
		positionMs: 0,
		durationMs: null,
		volume: 1,
		muted: false,
		capabilities: createIdleCapabilities(),
		error: null,
		updatedAtMs: nowMs
	});
}

/**
 * Returns true if an incoming adapter event belongs to an outdated playback generation
 * and should be ignored by the controller.
 */
export function isStaleGeneration(
	eventGeneration: PlaybackGeneration,
	currentGeneration: PlaybackGeneration
): boolean {
	return eventGeneration !== currentGeneration;
}
