import { CanvasManager } from './canvas';
import { RealtimeManager } from './realtime';
import { DrawingState } from './drawingState';
import { Toolbar } from './toolbar';
import { UserManager } from './userManager';
import { DrawingOperation, Point } from './types';

export class CollaborativeCanvas {
  private canvas: CanvasManager;
  private realtime: RealtimeManager;
  private state: DrawingState;
  private toolbar: Toolbar;
  private userManager: UserManager;

  private isDrawing = false;
  private currentPoints: Point[] = [];
  private userId: string;
  private animationFrameId: number | null = null;

  constructor() {
    this.userId = this.generateUserId();

    const canvasEl = document.getElementById('canvas') as HTMLCanvasElement;
    this.canvas = new CanvasManager(canvasEl);

    this.realtime = new RealtimeManager(this.userId);
    this.state = new DrawingState();

    this.toolbar = new Toolbar(
      document.getElementById('brush-btn') as HTMLButtonElement,
      document.getElementById('eraser-btn') as HTMLButtonElement,
      document.getElementById('color-input') as HTMLInputElement,
      document.getElementById('width-input') as HTMLInputElement,
      document.getElementById('width-value') as HTMLElement,
      document.getElementById('undo-btn') as HTMLButtonElement,
      document.getElementById('redo-btn') as HTMLButtonElement,
      document.getElementById('clear-btn') as HTMLButtonElement
    );

    this.userManager = new UserManager(
      document.getElementById('users-list') as HTMLElement
    );

    this.setupEventListeners();
    this.setupRealtimeHandlers();
    this.updateToolbarState();
  }

  async init() {
    await this.realtime.connect();
    this.startRenderLoop();
  }

  private setupEventListeners() {
    const canvasEl = document.getElementById('canvas') as HTMLCanvasElement;

    canvasEl.addEventListener('mousedown', (e) => this.startDrawing(e));
    canvasEl.addEventListener('mousemove', (e) => this.draw(e));
    canvasEl.addEventListener('mouseup', () => this.stopDrawing());
    canvasEl.addEventListener('mouseleave', () => this.stopDrawing());

    canvasEl.addEventListener('touchstart', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.startDrawing({
        clientX: touch.clientX,
        clientY: touch.clientY
      } as MouseEvent);
    });

    canvasEl.addEventListener('touchmove', (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.draw({
        clientX: touch.clientX,
        clientY: touch.clientY
      } as MouseEvent);
    });

    canvasEl.addEventListener('touchend', (e) => {
      e.preventDefault();
      this.stopDrawing();
    });

    canvasEl.addEventListener('mousemove', (e) => {
      const point = this.canvas.getCanvasCoordinates(e.clientX, e.clientY);
      this.realtime.updateCursor(point.x, point.y, this.isDrawing);
    });

    this.toolbar.onUndo(() => this.handleUndo());
    this.toolbar.onRedo(() => this.handleRedo());
    this.toolbar.onClear(() => this.handleClear());

    document.addEventListener('keydown', (e) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
        e.preventDefault();
        this.handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
        e.preventDefault();
        this.handleRedo();
      }
    });
  }

  private setupRealtimeHandlers() {
    this.realtime.onOperation((operation) => {
      this.state.addOperation(operation);
      this.canvas.drawOperation(operation);
      this.canvas.render();
      this.updateToolbarState();
    });

    this.realtime.onUndo(() => {
      this.state.undo();
      this.canvas.redrawAll(this.state.getOperations());
      this.updateToolbarState();
    });

    this.realtime.onRedo(() => {
      this.state.redo();
      this.canvas.redrawAll(this.state.getOperations());
      this.updateToolbarState();
    });

    this.realtime.onUserUpdate((users) => {
      this.userManager.updateUsers(users.filter(u => u.id !== this.userId));
    });
  }

  private startDrawing(e: MouseEvent) {
    this.isDrawing = true;
    const point = this.canvas.getCanvasCoordinates(e.clientX, e.clientY);
    this.currentPoints = [point];
    this.realtime.updateCursor(point.x, point.y, true);
  }

  private draw(e: MouseEvent) {
    if (!this.isDrawing) return;

    const point = this.canvas.getCanvasCoordinates(e.clientX, e.clientY);
    this.currentPoints.push(point);

    const toolState = this.toolbar.getState();
    const tempOperation: DrawingOperation = {
      id: `${this.userId}-${Date.now()}`,
      type: toolState.tool === 'brush' ? 'draw' : 'erase',
      points: [...this.currentPoints],
      color: toolState.color,
      width: toolState.width,
      userId: this.userId,
      timestamp: Date.now()
    };

    this.canvas.redrawAll(this.state.getOperations());
    this.canvas.drawOperation(tempOperation);

    this.realtime.updateCursor(point.x, point.y, true);
  }

  private stopDrawing() {
    if (!this.isDrawing) return;

    this.isDrawing = false;

    if (this.currentPoints.length > 1) {
      const toolState = this.toolbar.getState();
      const operation: DrawingOperation = {
        id: `${this.userId}-${Date.now()}`,
        type: toolState.tool === 'brush' ? 'draw' : 'erase',
        points: [...this.currentPoints],
        color: toolState.color,
        width: toolState.width,
        userId: this.userId,
        timestamp: Date.now()
      };

      this.state.addOperation(operation);
      this.realtime.broadcastOperation(operation);
      this.updateToolbarState();
    }

    this.currentPoints = [];
  }

  private handleUndo() {
    if (this.state.canUndo()) {
      this.state.undo();
      this.canvas.redrawAll(this.state.getOperations());
      this.realtime.broadcastUndo();
      this.updateToolbarState();
    }
  }

  private handleRedo() {
    if (this.state.canRedo()) {
      this.state.redo();
      this.canvas.redrawAll(this.state.getOperations());
      this.realtime.broadcastRedo();
      this.updateToolbarState();
    }
  }

  private handleClear() {
    if (confirm('Clear the entire canvas? This will affect all users.')) {
      this.state.clear();
      this.canvas.clear();
      this.updateToolbarState();
    }
  }

  private updateToolbarState() {
    this.toolbar.setUndoEnabled(this.state.canUndo());
    this.toolbar.setRedoEnabled(this.state.canRedo());
  }

  private startRenderLoop() {
    const render = () => {
      this.canvas.render();

      const otherUsers = this.userManager.getUsers();
      otherUsers.forEach(user => {
        this.canvas.drawCursor(user.cursorX, user.cursorY, user.color);
      });

      this.animationFrameId = requestAnimationFrame(render);
    };

    render();
  }

  private generateUserId(): string {
    return `user-${Math.random().toString(36).substring(2, 11)}`;
  }

  destroy() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
    }
    this.realtime.disconnect();
  }
}
