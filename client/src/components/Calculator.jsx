import React, { useRef } from 'react';

const BUTTONS = [
  { label: 'AC',  type: 'action',   value: 'AC'  },
  { label: '+/-', type: 'action',   value: 'sign' },
  { label: '%',   type: 'action',   value: '%'   },
  { label: '÷',   type: 'operator', value: '/'   },

  { label: '7',   type: 'number',   value: '7'   },
  { label: '8',   type: 'number',   value: '8'   },
  { label: '9',   type: 'number',   value: '9'   },
  { label: '×',   type: 'operator', value: '*'   },

  { label: '4',   type: 'number',   value: '4'   },
  { label: '5',   type: 'number',   value: '5'   },
  { label: '6',   type: 'number',   value: '6'   },
  { label: '−',   type: 'operator', value: '-'   },

  { label: '1',   type: 'number',   value: '1'   },
  { label: '2',   type: 'number',   value: '2'   },
  { label: '3',   type: 'number',   value: '3'   },
  { label: '+',   type: 'operator', value: '+'   },

  { label: '0',   type: 'number',   value: '0',  span: true },
  { label: '.',   type: 'number',   value: '.'   },
  { label: '=',   type: 'equals',   value: '='   },
];

export default function Calculator({ expression, result, isError, isLoading, onButton, onHistory }) {
  const displayRef = useRef(null);

  const addRipple = (e) => {
    const btn = e.currentTarget;
    const rect = btn.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = e.clientX - rect.left - size / 2;
    const y = e.clientY - rect.top  - size / 2;
    const ripple = document.createElement('span');
    ripple.classList.add('ripple');
    Object.assign(ripple.style, {
      width:  `${size}px`,
      height: `${size}px`,
      left:   `${x}px`,
      top:    `${y}px`,
    });
    btn.appendChild(ripple);
    ripple.addEventListener('animationend', () => ripple.remove());
  };

  const handleClick = (e, value) => {
    addRipple(e);
    onButton(value);
  };

  return (
    <div className="calculator-card">
      {/* DISPLAY */}
      <div className="display" ref={displayRef}>
        <div className="display-expression">{expression || '\u00A0'}</div>
        <div className={`display-result ${isError ? 'error' : ''}`}>
          {isLoading ? <span className="spinner" /> : (result || '0')}
        </div>
      </div>

      {/* BUTTON GRID */}
      <div className="btn-grid">
        {BUTTONS.map((btn) => (
          <button
            key={btn.label}
            id={`btn-${btn.label.replace(/[^a-zA-Z0-9]/g, '_')}`}
            className={`btn ${btn.type} ${btn.span ? 'zero' : ''}`}
            onClick={(e) => handleClick(e, btn.value)}
            aria-label={btn.label}
          >
            {btn.label}
          </button>
        ))}
      </div>
    </div>
  );
}
