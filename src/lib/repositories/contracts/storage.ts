import type { Milliseconds, TrackRef } from '#lib/player/domain/types.ts';

export interface PlaylistRecord {
	readonly id: string;
	readonly name: string;
	readonly trackIds: readonly string[];
	readonly createdAtMs: Milliseconds;
	readonly updatedAtMs: Milliseconds;
}

export interface UserSettingsRecord {
	readonly volume: number;
	readonly muted: boolean;
	readonly updatedAtMs: Milliseconds;
}

/**
 * Local persistence contracts.
 *
 * Status: Contract only (foundation phase). IndexedDB implementations will live under
 * src/lib/repositories/indexeddb/ when library and playlist features are implemented.
 */
export interface TrackRepository {
	getById(id: string): Promise<TrackRef | null>;
	listAll(): Promise<readonly TrackRef[]>;
	save(track: TrackRef): Promise<void>;
	remove(id: string): Promise<void>;
}

export interface PlaylistRepository {
	getById(id: string): Promise<PlaylistRecord | null>;
	listAll(): Promise<readonly PlaylistRecord[]>;
	save(playlist: PlaylistRecord): Promise<void>;
	remove(id: string): Promise<void>;
}

export interface SettingsRepository {
	get(): Promise<UserSettingsRecord | null>;
	save(settings: UserSettingsRecord): Promise<void>;
}
