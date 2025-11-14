import { useEffect, useRef } from 'react';
import { CollaborativeCanvas } from './app';

function App() {
  const appRef = useRef<CollaborativeCanvas | null>(null);

  useEffect(() => {
    const app = new CollaborativeCanvas();
    app.init();
    appRef.current = app;

    return () => {
      if (appRef.current) {
        appRef.current.destroy();
      }
    };
  }, []);

  return (
    <div className="app-container">
      <header className="app-header">
        <h1 className="app-title">Collaborative Drawing Canvas</h1>
        <div className="app-subtitle">Draw with others in real-time</div>
      </header>

      <div className="main-content">
        <aside className="sidebar">
          <div className="toolbar">
            <div className="toolbar-section">
              <label className="toolbar-label">Tools</label>
              <div className="tool-buttons">
                <button id="brush-btn" className="tool-btn active">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 19l7-7 3 3-7 7-3-3z"/>
                    <path d="M18 13l-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/>
                    <path d="M2 2l7.586 7.586"/>
                  </svg>
                  Brush
                </button>
                <button id="eraser-btn" className="tool-btn">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M20 20H7L3 16l8-8 9 9z"/>
                    <path d="M7 20l9-9"/>
                  </svg>
                  Eraser
                </button>
              </div>
            </div>

            <div className="toolbar-section">
              <label className="toolbar-label" htmlFor="color-input">Color</label>
              <input
                type="color"
                id="color-input"
                className="color-input"
                defaultValue="#000000"
              />
            </div>

            <div className="toolbar-section">
              <label className="toolbar-label" htmlFor="width-input">
                Width: <span id="width-value">3</span>px
              </label>
              <input
                type="range"
                id="width-input"
                className="width-input"
                min="1"
                max="50"
                defaultValue="3"
              />
            </div>

            <div className="toolbar-section">
              <label className="toolbar-label">Actions</label>
              <div className="action-buttons">
                <button id="undo-btn" className="action-btn" disabled>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 7v6h6"/>
                    <path d="M21 17a9 9 0 00-9-9 9 9 0 00-9 9"/>
                  </svg>
                  Undo
                </button>
                <button id="redo-btn" className="action-btn" disabled>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M21 7v6h-6"/>
                    <path d="M3 17a9 9 0 019-9 9 9 0 019 9"/>
                  </svg>
                  Redo
                </button>
                <button id="clear-btn" className="action-btn clear-btn">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M3 6h18"/>
                    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2"/>
                  </svg>
                  Clear
                </button>
              </div>
            </div>
          </div>

          <div className="users-panel">
            <div id="users-list"></div>
          </div>
        </aside>

        <main className="canvas-container">
          <canvas id="canvas" className="drawing-canvas"></canvas>
        </main>
      </div>
    </div>
  );
}

export default App;
