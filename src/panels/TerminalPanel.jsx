import React, { useState, useRef, useEffect } from 'react';
import { sendTerminalCommand, getTerminalBuffer } from '../hooks/useTerminal';

export default function TerminalPanel({ output, connected, onSendCommand }) {
  const [input, setInput] = useState('');
  const [retryCount, setRetryCount] = useState(0);
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const outputRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    outputRef.current?.scrollTo(0, outputRef.current.scrollHeight);
  }, [output]);

  const handleSend = () => {
    const trimmed = input.trim();
    if (!trimmed) return;
    
    setHistory(prev => [...prev.slice(-50), trimmed]);
    setHistoryIndex(-1);
    
    sendTerminalCommand(trimmed);
    setInput('');
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSend();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const newIndex = historyIndex < history.length - 1 ? historyIndex + 1 : historyIndex;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex] || '');
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const newIndex = historyIndex - 1;
        setHistoryIndex(newIndex);
        setInput(history[history.length - 1 - newIndex] || '');
      } else if (historyIndex === 0) {
        setHistoryIndex(-1);
        setInput('');
      }
    } else if (e.key === 'c' && e.ctrlKey) {
      // Cancel current input
      setInput('');
    } else if (e.key === 'l' && e.ctrlKey) {
      // Clear screen
      getTerminalBuffer();
    }
  };

  const handleRetry = () => {
    setRetryCount(0);
  };

  const getLineStyle = (line) => {
    if (line.type === 'command') return { color: 'var(--g)' };
    if (line.type === 'stderr') return { color: 'var(--r)' };
    if (line.type === 'system') return { color: 'var(--a)' };
    return { color: 'var(--t)' };
  };

  return (
    <div style={styles.container}>
      {/* Status bar */}
      <div style={styles.statusBar}>
        <div style={styles.statusLeft}>
          <span style={{
            ...styles.statusDot,
            background: connected ? 'var(--g)' : 'var(--r)',
          }} />
          <span style={styles.statusText}>
            {connected ? 'Connected' : 'Disconnected'}
          </span>
          {retryCount > 0 && (
            <span style={styles.retryInfo}>
              Retry #{retryCount}/4
            </span>
          )}
        </div>
        <div style={styles.statusRight}>
          <button onClick={getTerminalBuffer} style={styles.statusButton}>
            ↻ Buffer
          </button>
        </div>
      </div>

      {/* Output */}
      <div ref={outputRef} style={styles.output}>
        {output.length === 0 && (
          <div style={styles.welcome}>
            <div style={styles.welcomeText}>STILETTO TERMINAL</div>
            <div style={styles.welcomeSubtext}>
              Real bash shell - commands run on your system
            </div>
            {!connected && (
              <div style={styles.connectionError}>
                ⚠ WebSocket not connected. Make sure server is running.
              </div>
            )}
          </div>
        )}
        
        {output.map((line, idx) => (
          <div key={idx} style={{ ...styles.line, ...getLineStyle(line) }}>
            {line.type === 'command' && <span style={styles.prompt}>$ </span>}
            <span style={styles.lineContent}>
              {line.content || line.data || line}
            </span>
          </div>
        ))}
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <span style={styles.inputPrompt}>$</span>
        <input
          ref={inputRef}
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={!connected}
          style={styles.input}
          autoFocus
          autoComplete="off"
          spellCheck={false}
        />
        {input && (
          <button onClick={handleSend} style={styles.runButton}>
            ▶
          </button>
        )}
      </div>

      {/* Agentic fix info */}
      {retryCount >= 3 && (
        <div style={styles.fixWarning}>
          Terminal error persist after {retryCount} retries. 
          Agent will analyze and attempt fix...
        </div>
      )}
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    background: 'var(--bg)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
    overflow: 'hidden',
  },
  statusBar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '8px 12px',
    background: 'var(--b)',
    borderBottom: '1px solid var(--t3)',
  },
  statusLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
  },
  statusText: {
    fontSize: '11px',
    color: 'var(--t2)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  retryInfo: {
    fontSize: '10px',
    color: 'var(--a)',
    padding: '2px 6px',
    background: 'var(--b)',
    borderRadius: '4px',
  },
  statusRight: {
    display: 'flex',
    gap: '8px',
  },
  statusButton: {
    padding: '4px 8px',
    background: 'transparent',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t2)',
    fontSize: '10px',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  output: {
    flex: 1,
    overflow: 'auto',
    padding: '12px',
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: '12px',
    lineHeight: '1.6',
  },
  welcome: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    gap: '12px',
  },
  welcomeText: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: 'var(--c)',
    fontFamily: '"Syne", sans-serif',
    letterSpacing: '4px',
  },
  welcomeSubtext: {
    fontSize: '12px',
    color: 'var(--t2)',
  },
  connectionError: {
    color: 'var(--r)',
    fontSize: '12px',
    padding: '8px 16px',
    background: 'var(--b)',
    borderRadius: '4px',
    border: '1px solid var(--r)',
  },
  line: {
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
  prompt: {
    color: 'var(--g)',
    fontWeight: 'bold',
    marginRight: '4px',
  },
  lineContent: {
    color: 'inherit',
  },
  inputArea: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px',
    background: 'var(--b)',
    borderTop: '1px solid var(--t3)',
  },
  inputPrompt: {
    color: 'var(--g)',
    fontSize: '14px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  input: {
    flex: 1,
    padding: '8px 0',
    background: 'transparent',
    border: 'none',
    color: 'var(--t)',
    fontSize: '13px',
    fontFamily: '"JetBrains Mono", monospace',
    outline: 'none',
  },
  runButton: {
    padding: '6px 12px',
    background: 'var(--g)',
    border: 'none',
    borderRadius: '4px',
    color: 'var(--bg)',
    fontSize: '12px',
    cursor: 'pointer',
  },
  fixWarning: {
    padding: '8px 12px',
    background: 'var(--a)',
    color: 'var(--bg)',
    fontSize: '11px',
    textAlign: 'center',
    fontFamily: '"JetBrains Mono", monospace',
  },
};