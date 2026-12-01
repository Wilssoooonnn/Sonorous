import type {
	Milliseconds,
	PlaybackSnapshot,
	PlayerAdapter,
	ProviderId,
	QueueEntry,
	Unsubscribe
} from '#lib/player/domain/types.ts';

/**
 * Application-level player coordinator contract.
 *
 * Status: Contract only (foundation phase). Concrete orchestration, single-active-source
 * switching, and queue management will be implemented in the next phase alongside
 * the local audio adapter.
 */
export interface PlayerController {
	getSnapshot(): PlaybackSnapshot;
	subscribe(listener: (snapshot: PlaybackSnapshot) => void): Unsubscribe;
	registerAdapter(adapter: PlayerAdapter): void;
	unregisterAdapter(provider: ProviderId): Promise<void>;
	loadAndPlay(entry: QueueEntry): Promise<void>;
	play(): Promise<void>;
	pause(): Promise<void>;
	seek(positionMs: Milliseconds): Promise<void>;
	setVolume(volume: number): Promise<void>;
	stop(): Promise<void>;
	dispose(): Promise<void>;
}
