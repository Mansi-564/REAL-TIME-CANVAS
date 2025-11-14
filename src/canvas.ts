import { DrawingOperation, Point } from './types';

export class CanvasManager {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private offscreenCanvas: HTMLCanvasElement;
  private offscreenCtx: CanvasRenderingContext2D;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d', { willReadFrequently: false })!;

    this.offscreenCanvas = document.createElement('canvas');
    this.offscreenCtx = this.offscreenCanvas.getContext('2d')!;

    this.resizeCanvas();
    window.addEventListener('resize', () => this.resizeCanvas());
  }

  private resizeCanvas() {
    const rect = this.canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    this.canvas.width = rect.width * dpr;
    this.canvas.height = rect.height * dpr;
    this.offscreenCanvas.width = this.canvas.width;
    this.offscreenCanvas.height = this.canvas.height;

    this.ctx.scale(dpr, dpr);
    this.offscreenCtx.scale(dpr, dpr);
  }

  clear() {
    const rect = this.canvas.getBoundingClientRect();
    this.ctx.clearRect(0, 0, rect.width, rect.height);
    this.offscreenCtx.clearRect(0, 0, rect.width, rect.height);
  }

  drawOperation(operation: DrawingOperation) {
    const ctx = this.offscreenCtx;

    if (operation.points.length < 2) return;

    ctx.save();
    ctx.strokeStyle = operation.color;
    ctx.lineWidth = operation.width;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    if (operation.type === 'erase') {
      ctx.globalCompositeOperation = 'destination-out';
    } else {
      ctx.globalCompositeOperation = 'source-over';
    }

    ctx.beginPath();
    ctx.moveTo(operation.points[0].x, operation.points[0].y);

    for (let i = 1; i < operation.points.length; i++) {
      const point = operation.points[i];
      const prevPoint = operation.points[i - 1];

      const midX = (prevPoint.x + point.x) / 2;
      const midY = (prevPoint.y + point.y) / 2;
      ctx.quadraticCurveTo(prevPoint.x, prevPoint.y, midX, midY);
    }

    const lastPoint = operation.points[operation.points.length - 1];
    ctx.lineTo(lastPoint.x, lastPoint.y);
    ctx.stroke();
    ctx.restore();
  }

  redrawAll(operations: DrawingOperation[]) {
    const rect = this.canvas.getBoundingClientRect();
    this.offscreenCtx.clearRect(0, 0, rect.width, rect.height);

    operations.forEach(op => this.drawOperation(op));
    this.render();
  }

  render() {
    const rect = this.canvas.getBoundingClientRect();
    this.ctx.clearRect(0, 0, rect.width, rect.height);
    this.ctx.drawImage(this.offscreenCanvas, 0, 0);
  }

  drawCursor(x: number, y: number, color: string) {
    this.ctx.save();
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = '#ffffff';
    this.ctx.lineWidth = 2;

    this.ctx.beginPath();
    this.ctx.arc(x, y, 8, 0, Math.PI * 2);
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.restore();
  }

  getCanvasCoordinates(clientX: number, clientY: number): Point {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }
}
