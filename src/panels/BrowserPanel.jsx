import React, { useState, useRef } from 'react';

export default function BrowserPanel({ url, onUrlChange }) {
  const [inputUrl, setInputUrl] = useState(url);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const iframeRef = useRef(null);

  const handleNavigate = () => {
    let finalUrl = inputUrl.trim();
    if (!finalUrl.startsWith('http://') && !finalUrl.startsWith('https://')) {
      finalUrl = 'https://' + finalUrl;
    }
    setError(null);
    onUrlChange(finalUrl);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      handleNavigate();
    }
  };

  const handleLoad = () => {
    setIsLoading(false);
  };

  const handleError = () => {
    setIsLoading(false);
    setError('Failed to load page');
  };

  const handleBack = () => {
    if (iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.history.back();
      } catch (e) {
        // Cross-origin restriction
      }
    }
  };

  const handleForward = () => {
    if (iframeRef.current?.contentWindow) {
      try {
        iframeRef.current.contentWindow.history.forward();
      } catch (e) {
        // Cross-origin restriction
      }
    }
  };

  return (
    <div style={styles.container}>
      {/* Tab bar */}
      <div style={styles.tabBar}>
        <div style={styles.tabs}>
          <div style={styles.tab}>
            <span style={styles.tabIcon}>⊕</span>
            <span style={styles.tabTitle}>New Tab</span>
            <button style={styles.tabClose}>×</button>
          </div>
        </div>
        <button style={styles.newTab}>+</button>
      </div>

      {/* URL bar */}
      <div style={styles.urlBar}>
        <button onClick={handleBack} style={styles.navButton} title="Back">←</button>
        <button onClick={handleForward} style={styles.navButton} title="Forward">→</button>
        <button onClick={() => onUrlChange(url)} style={styles.navButton} title="Reload">↻</button>
        
        <div style={styles.urlInputWrapper}>
          <span style={styles.lockIcon}>🔒</span>
          <input
            type="text"
            value={inputUrl}
            onChange={(e) => setInputUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            style={styles.urlInput}
            placeholder="Enter URL..."
          />
        </div>
        
        <button onClick={handleNavigate} style={styles.goButton}>Go</button>
      </div>

      {/* Content */}
      <div style={styles.content}>
        {isLoading && (
          <div style={styles.loading}>Loading...</div>
        )}
        
        {error && (
          <div style={styles.error}>
            <div style={styles.errorIcon}>⚠</div>
            <div>{error}</div>
            <button onClick={handleNavigate} style={styles.retryButton}>
              Retry
            </button>
          </div>
        )}
        
        <iframe
          ref={iframeRef}
          src={url}
          style={styles.iframe}
          onLoad={handleLoad}
          onError={handleError}
          sandbox="allow-scripts allow-same-origin allow-forms"
          title="Browser"
        />
      </div>

      {/* Manual URL add */}
      <div style={styles.manualAdd}>
        <input
          type="text"
          placeholder="Add URL manually..."
          style={styles.manualInput}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              setInputUrl(e.target.value);
              onUrlChange(e.target.value);
            }
          }}
        />
      </div>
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
  tabBar: {
    display: 'flex',
    alignItems: 'center',
    padding: '4px',
    background: 'var(--b)',
    borderBottom: '1px solid var(--t3)',
  },
  tabs: {
    flex: 1,
    display: 'flex',
    gap: '2px',
  },
  tab: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 10px',
    background: 'var(--t3)',
    borderRadius: '4px',
    fontSize: '11px',
    color: 'var(--t)',
  },
  tabIcon: {
    fontSize: '12px',
  },
  tabTitle: {
    maxWidth: '100px',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  tabClose: {
    background: 'transparent',
    border: 'none',
    color: 'var(--t2)',
    cursor: 'pointer',
    fontSize: '14px',
    padding: '0',
  },
  newTab: {
    width: '24px',
    height: '24px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t2)',
    cursor: 'pointer',
    fontSize: '14px',
  },
  urlBar: {
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '8px 12px',
    background: 'var(--b)',
    borderBottom: '1px solid var(--t3)',
  },
  navButton: {
    width: '28px',
    height: '28px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t2)',
    cursor: 'pointer',
    fontSize: '12px',
  },
  urlInputWrapper: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '6px',
    padding: '6px 10px',
    background: 'var(--bg)',
    borderRadius: '4px',
    border: '1px solid var(--t3)',
  },
  lockIcon: {
    fontSize: '12px',
  },
  urlInput: {
    flex: 1,
    background: 'transparent',
    border: 'none',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
    outline: 'none',
  },
  goButton: {
    padding: '6px 14px',
    background: 'var(--c)',
    border: 'none',
    borderRadius: '4px',
    color: 'var(--bg)',
    fontSize: '11px',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  content: {
    flex: 1,
    position: 'relative',
    background: 'var(--bg)',
  },
  loading: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    color: 'var(--t2)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  error: {
    position: 'absolute',
    top: '50%',
    left: '50%',
    transform: 'translate(-50%, -50%)',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '12px',
    color: 'var(--r)',
  },
  errorIcon: {
    fontSize: '32px',
  },
  retryButton: {
    padding: '8px 16px',
    background: 'var(--b)',
    border: '1px solid var(--r)',
    borderRadius: '4px',
    color: 'var(--r)',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  iframe: {
    width: '100%',
    height: '100%',
    border: 'none',
    background: 'white',
  },
  manualAdd: {
    padding: '8px 12px',
    background: 'var(--b)',
    borderTop: '1px solid var(--t3)',
  },
  manualInput: {
    width: '100%',
    padding: '8px 12px',
    background: 'var(--bg)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '11px',
    fontFamily: '"JetBrains Mono", monospace',
  },
};