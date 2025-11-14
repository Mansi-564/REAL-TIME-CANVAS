export interface ToolbarState {
  tool: 'brush' | 'eraser';
  color: string;
  width: number;
}

export class Toolbar {
  private state: ToolbarState = {
    tool: 'brush',
    color: '#000000',
    width: 3
  };

  private onChange: ((state: ToolbarState) => void) | null = null;

  constructor(
    private brushBtn: HTMLButtonElement,
    private eraserBtn: HTMLButtonElement,
    private colorInput: HTMLInputElement,
    private widthInput: HTMLInputElement,
    private widthValue: HTMLElement,
    private undoBtn: HTMLButtonElement,
    private redoBtn: HTMLButtonElement,
    private clearBtn: HTMLButtonElement
  ) {
    this.setupEventListeners();
    this.updateUI();
  }

  private setupEventListeners() {
    this.brushBtn.addEventListener('click', () => {
      this.state.tool = 'brush';
      this.updateUI();
      this.notifyChange();
    });

    this.eraserBtn.addEventListener('click', () => {
      this.state.tool = 'eraser';
      this.updateUI();
      this.notifyChange();
    });

    this.colorInput.addEventListener('input', (e) => {
      this.state.color = (e.target as HTMLInputElement).value;
      this.notifyChange();
    });

    this.widthInput.addEventListener('input', (e) => {
      this.state.width = parseInt((e.target as HTMLInputElement).value);
      this.widthValue.textContent = this.state.width.toString();
      this.notifyChange();
    });
  }

  private updateUI() {
    if (this.state.tool === 'brush') {
      this.brushBtn.classList.add('active');
      this.eraserBtn.classList.remove('active');
    } else {
      this.brushBtn.classList.remove('active');
      this.eraserBtn.classList.add('active');
    }
  }

  private notifyChange() {
    if (this.onChange) {
      this.onChange({ ...this.state });
    }
  }

  onStateChange(callback: (state: ToolbarState) => void) {
    this.onChange = callback;
  }

  getState(): ToolbarState {
    return { ...this.state };
  }

  setUndoEnabled(enabled: boolean) {
    this.undoBtn.disabled = !enabled;
  }

  setRedoEnabled(enabled: boolean) {
    this.redoBtn.disabled = !enabled;
  }

  onUndo(callback: () => void) {
    this.undoBtn.addEventListener('click', callback);
  }

  onRedo(callback: () => void) {
    this.redoBtn.addEventListener('click', callback);
  }

  onClear(callback: () => void) {
    this.clearBtn.addEventListener('click', callback);
  }
}
