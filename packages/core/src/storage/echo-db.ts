import Dexie, { type Table } from 'dexie';
import type { EchoEvent, RrwebEventEnvelope, SessionMetadata } from '@echo/types';

// ─── Schema types ─────────────────────────────────────────────────────────────

export interface StoredSession {
  sessionId: string; // primary key
  metadata: SessionMetadata;
  state: 'recording' | 'paused' | 'stopped';
  createdAt: number; // Unix ms
  updatedAt: number;
}

export interface StoredEventChunk {
  id?: number; // auto-increment primary key
  sessionId: string;
  chunkIndex: number;
  events: RrwebEventEnvelope[];
  storedAt: number;
}

export interface StoredEchoEvent {
  id?: number;
  sessionId: string;
  event: EchoEvent;
  storedAt: number;
}

// ─── Database ─────────────────────────────────────────────────────────────────

/**
 * EchoDatabase is the single IndexedDB instance for the extension.
 *
 * Data survives service worker suspension because it lives in IndexedDB,
 * not in memory. The background worker is entirely stateless — it reads
 * from here on startup to recover an in-progress recording.
 */
export class EchoDatabase extends Dexie {
  sessions!: Table<StoredSession, string>;
  rrwebChunks!: Table<StoredEventChunk, number>;
  echoEvents!: Table<StoredEchoEvent, number>;

  constructor() {
    super('echo_v1');

    this.version(1).stores({
      sessions: 'sessionId, state, createdAt',
      rrwebChunks: '++id, sessionId, chunkIndex',
      echoEvents: '++id, sessionId, [sessionId+event.type]',
    });
  }

  // ─── Sessions ──────────────────────────────────────────────────────────────

  async saveSession(session: StoredSession): Promise<void> {
    await this.sessions.put(session);
  }

  async getSession(sessionId: string): Promise<StoredSession | undefined> {
    return this.sessions.get(sessionId);
  }

  async getActiveSession(): Promise<StoredSession | undefined> {
    return this.sessions.where('state').anyOf(['recording', 'paused']).first();
  }

  async updateSessionState(
    sessionId: string,
    state: StoredSession['state'],
  ): Promise<void> {
    await this.sessions.update(sessionId, { state, updatedAt: Date.now() });
  }

  // ─── rrweb chunks ──────────────────────────────────────────────────────────

  async appendRrwebChunk(sessionId: string, events: RrwebEventEnvelope[]): Promise<void> {
    const existing = await this.rrwebChunks
      .where('sessionId')
      .equals(sessionId)
      .count();

    await this.rrwebChunks.add({
      sessionId,
      chunkIndex: existing,
      events,
      storedAt: Date.now(),
    });
  }

  async getRrwebChunks(sessionId: string): Promise<RrwebEventEnvelope[][]> {
    const chunks = await this.rrwebChunks
      .where('sessionId')
      .equals(sessionId)
      .sortBy('chunkIndex');
    return chunks.map((c) => c.events);
  }

  // ─── Echo events ───────────────────────────────────────────────────────────

  async appendEchoEvent(sessionId: string, event: EchoEvent): Promise<void> {
    await this.echoEvents.add({ sessionId, event, storedAt: Date.now() });
  }

  async getEchoEvents(sessionId: string): Promise<EchoEvent[]> {
    const rows = await this.echoEvents
      .where('sessionId')
      .equals(sessionId)
      .sortBy('id');
    return rows.map((r) => r.event);
  }

  // ─── Cleanup ───────────────────────────────────────────────────────────────

  async deleteSession(sessionId: string): Promise<void> {
    await this.transaction('rw', this.sessions, this.rrwebChunks, this.echoEvents, async () => {
      await this.sessions.delete(sessionId);
      await this.rrwebChunks.where('sessionId').equals(sessionId).delete();
      await this.echoEvents.where('sessionId').equals(sessionId).delete();
    });
  }
}
