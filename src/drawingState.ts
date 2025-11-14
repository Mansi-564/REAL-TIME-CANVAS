import { DrawingOperation } from './types';

export class DrawingState {
  private operations: DrawingOperation[] = [];
  private undoneOperations: DrawingOperation[] = [];

  addOperation(operation: DrawingOperation) {
    this.operations.push(operation);
    this.undoneOperations = [];
  }

  undo(): DrawingOperation | null {
    const operation = this.operations.pop();
    if (operation) {
      this.undoneOperations.push(operation);
      return operation;
    }
    return null;
  }

  redo(): DrawingOperation | null {
    const operation = this.undoneOperations.pop();
    if (operation) {
      this.operations.push(operation);
      return operation;
    }
    return null;
  }

  getOperations(): DrawingOperation[] {
    return [...this.operations];
  }

  canUndo(): boolean {
    return this.operations.length > 0;
  }

  canRedo(): boolean {
    return this.undoneOperations.length > 0;
  }

  clear() {
    this.operations = [];
    this.undoneOperations = [];
  }
}
