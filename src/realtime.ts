import { createClient, RealtimeChannel } from '@supabase/supabase-js';
import { DrawingOperation, User } from './types';

export class RealtimeManager {
  private supabase;
  private channel: RealtimeChannel | null = null;
  private userId: string;
  private roomId: string;

  private onOperationCallback: ((op: DrawingOperation) => void) | null = null;
  private onUndoCallback: (() => void) | null = null;
  private onRedoCallback: (() => void) | null = null;
  private onUserUpdateCallback: ((users: User[]) => void) | null = null;

  constructor(userId: string, roomId: string = 'default-room') {
    const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
    const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

    if (!supabaseUrl || !supabaseKey) {
      console.warn('Supabase credentials not configured - app will work in local-only mode');
      this.supabase = null;
    } else {
      this.supabase = createClient(supabaseUrl, supabaseKey);
    }

    this.userId = userId;
    this.roomId = roomId;
  }

  async connect() {
    if (!this.supabase) {
      console.info('Running in local-only mode (no real-time sync)');
      return;
    }

    this.channel = this.supabase.channel(`room:${this.roomId}`, {
      config: {
        broadcast: { self: false },
        presence: { key: this.userId }
      }
    });

    this.channel
      .on('broadcast', { event: 'draw' }, ({ payload }) => {
        if (this.onOperationCallback) {
          this.onOperationCallback(payload as DrawingOperation);
        }
      })
      .on('broadcast', { event: 'undo' }, () => {
        if (this.onUndoCallback) {
          this.onUndoCallback();
        }
      })
      .on('broadcast', { event: 'redo' }, () => {
        if (this.onRedoCallback) {
          this.onRedoCallback();
        }
      })
      .on('presence', { event: 'sync' }, () => {
        const state = this.channel!.presenceState();
        const users: User[] = [];

        Object.keys(state).forEach(key => {
          const presences = state[key];
          if (presences && presences.length > 0) {
            users.push(presences[0] as User);
          }
        });

        if (this.onUserUpdateCallback) {
          this.onUserUpdateCallback(users);
        }
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          await this.channel!.track({
            id: this.userId,
            color: this.generateUserColor(),
            cursorX: 0,
            cursorY: 0,
            isDrawing: false
          });
        }
      });
  }

  disconnect() {
    if (this.channel) {
      this.channel.unsubscribe();
      this.channel = null;
    }
  }

  broadcastOperation(operation: DrawingOperation) {
    if (!this.supabase || !this.channel) return;
    this.channel.send({
      type: 'broadcast',
      event: 'draw',
      payload: operation
    });
  }

  broadcastUndo() {
    if (!this.supabase || !this.channel) return;
    this.channel.send({
      type: 'broadcast',
      event: 'undo'
    });
  }

  broadcastRedo() {
    if (!this.supabase || !this.channel) return;
    this.channel.send({
      type: 'broadcast',
      event: 'redo'
    });
  }

  async updateCursor(x: number, y: number, isDrawing: boolean) {
    if (!this.supabase || !this.channel) return;
    const currentState = this.channel.presenceState()[this.userId]?.[0];
    await this.channel.track({
      ...currentState,
      cursorX: x,
      cursorY: y,
      isDrawing
    });
  }

  onOperation(callback: (op: DrawingOperation) => void) {
    this.onOperationCallback = callback;
  }

  onUndo(callback: () => void) {
    this.onUndoCallback = callback;
  }

  onRedo(callback: () => void) {
    this.onRedoCallback = callback;
  }

  onUserUpdate(callback: (users: User[]) => void) {
    this.onUserUpdateCallback = callback;
  }

  private generateUserColor(): string {
    const colors = [
      '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
      '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'
    ];
    return colors[Math.floor(Math.random() * colors.length)];
  }
}
