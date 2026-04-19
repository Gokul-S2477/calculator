import React from 'react';

export default function History({ history, onClear, onSelect }) {
  const formatTime = (iso) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="history-panel">
      <div className="history-header">
        <h2>History</h2>
        {history.length > 0 && (
          <button className="clear-btn" onClick={onClear} id="btn-clear-history">
            Clear
          </button>
        )}
      </div>

      <div className="history-list">
        {history.length === 0 ? (
          <div className="history-empty">
            <div className="history-empty-icon">🧮</div>
            <p>No calculations yet.<br />Results will appear here.</p>
          </div>
        ) : (
          history.map((item) => (
            <div
              key={item.id}
              className="history-item"
              onClick={() => onSelect(item)}
              title="Click to reuse result"
              role="button"
              tabIndex={0}
              onKeyDown={(e) => e.key === 'Enter' && onSelect(item)}
            >
              <div className="history-expr">{item.expression}</div>
              <div className="history-result-row">
                <span className="history-res">= {item.result}</span>
                <span className="history-time">{formatTime(item.timestamp)}</span>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
