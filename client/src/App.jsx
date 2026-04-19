import { useState, useEffect, useCallback } from 'react';
import Calculator from './components/Calculator';
import History from './components/History';

const API_BASE = import.meta.env.VITE_API_URL || '/api';

export default function App() {
  const [expression, setExpression] = useState('');
  const [result, setResult]         = useState('');
  const [isError, setIsError]       = useState(false);
  const [isLoading, setIsLoading]   = useState(false);
  const [history, setHistory]       = useState([]);
  const [serverOnline, setServerOnline] = useState(true);

  // Fetch history on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await fetch(`${API_BASE}/history`);
      if (!res.ok) throw new Error('Server error');
      const data = await res.json();
      setHistory(data.history);
      setServerOnline(true);
    } catch {
      setServerOnline(false);
    }
  };

  const calculate = async (expr) => {
    if (!expr) return;
    setIsLoading(true);
    setIsError(false);
    try {
      const res = await fetch(`${API_BASE}/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ expression: expr }),
      });
      const data = await res.json();
      if (!res.ok) {
        setResult(data.error || 'Error');
        setIsError(true);
      } else {
        setResult(data.result);
        setExpression('');
        setHistory((prev) => [data.entry, ...prev].slice(0, 50));
      }
    } catch {
      setResult('Network Error');
      setIsError(true);
      setServerOnline(false);
    } finally {
      setIsLoading(false);
    }
  };

  const handleButton = useCallback((value) => {
    if (value === 'AC') {
      setExpression('');
      setResult('');
      setIsError(false);
      return;
    }
    if (value === '=') {
      calculate(expression);
      return;
    }
    if (value === 'sign') {
      setExpression((prev) => {
        if (!prev) return '-';
        if (prev.startsWith('-')) return prev.slice(1);
        return '-' + prev;
      });
      return;
    }
    if (value === '%') {
      setExpression((prev) => prev + '/100');
      return;
    }
    // Prevent appending after an error
    if (isError) {
      setIsError(false);
      setResult('');
      setExpression(value);
      return;
    }
    setExpression((prev) => prev + value);
  }, [expression, isError]);

  // Keyboard support
  useEffect(() => {
    const handleKey = (e) => {
      const map = {
        Enter: '=', Backspace: 'backspace',
        Escape: 'AC', '+': '+', '-': '-', '*': '*', '/': '/',
        '%': '%', '.': '.', '0': '0', '1': '1', '2': '2',
        '3': '3', '4': '4', '5': '5', '6': '6', '7': '7',
        '8': '8', '9': '9',
      };
      const v = map[e.key];
      if (!v) return;
      e.preventDefault();
      if (v === 'backspace') {
        setExpression((prev) => prev.slice(0, -1));
      } else {
        handleButton(v);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleButton]);

  const clearHistory = async () => {
    try {
      await fetch(`${API_BASE}/history`, { method: 'DELETE' });
      setHistory([]);
    } catch {
      setHistory([]);
    }
  };

  const handleHistorySelect = (item) => {
    setExpression('');
    setResult(item.result);
    setIsError(false);
  };

  return (
    <div className="app-wrapper">
      <div className="app-title">CalcPro</div>

      <div className="main-content">
        <Calculator
          expression={expression}
          result={result}
          isError={isError}
          isLoading={isLoading}
          onButton={handleButton}
        />
        <History
          history={history}
          onClear={clearHistory}
          onSelect={handleHistorySelect}
        />
      </div>

      <div className="status-bar">
        <span className={`status-dot ${serverOnline ? '' : 'offline'}`} />
        {serverOnline ? 'Backend connected · localhost:5000' : 'Backend offline'}
      </div>
    </div>
  );
}
