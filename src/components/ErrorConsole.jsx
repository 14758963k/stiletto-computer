import React from 'react';

export default function ErrorConsole({ errors, onClose }) {
  return (
    <div style={styles.overlay}>
      <div style={styles.container}>
        <div style={styles.header}>
          <span style={styles.title}>Error Console</span>
          <button onClick={onClose} style={styles.closeButton}>×</button>
        </div>
        
        <div style={styles.content}>
          {errors.length === 0 ? (
            <div style={styles.empty}>No errors</div>
          ) : (
            errors.map((err) => (
              <div key={err.id} style={styles.errorItem}>
                <div style={styles.errorHeader}>
                  <span style={styles.timestamp}>
                    {new Date(err.timestamp).toLocaleTimeString()}
                  </span>
                  {err.context && (
                    <span style={styles.context}>[{err.context}]</span>
                  )}
                </div>
                <div style={styles.errorMessage}>{err.error}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.8)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 2000,
  },
  container: {
    width: '90vw',
    maxWidth: '800px',
    maxHeight: '80vh',
    background: 'var(--bg)',
    border: '1px solid var(--r)',
    borderRadius: '8px',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 16px',
    background: 'var(--r)',
  },
  title: {
    color: 'var(--bg)',
    fontWeight: 'bold',
    fontSize: '14px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    color: 'var(--bg)',
    fontSize: '20px',
    cursor: 'pointer',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '12px',
  },
  empty: {
    color: 'var(--t2)',
    textAlign: 'center',
    padding: '40px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  errorItem: {
    padding: '10px',
    background: 'var(--b)',
    borderRadius: '4px',
    marginBottom: '8px',
    borderLeft: '3px solid var(--r)',
  },
  errorHeader: {
    display: 'flex',
    gap: '8px',
    marginBottom: '4px',
  },
  timestamp: {
    color: 'var(--t2)',
    fontSize: '10px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  context: {
    color: 'var(--a)',
    fontSize: '10px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  errorMessage: {
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
    wordBreak: 'break-word',
  },
};