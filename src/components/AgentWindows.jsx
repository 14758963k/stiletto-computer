import React, { useState, useRef, useEffect, useCallback } from 'react';

export default function AgentWindows({ agents, messages, thinking, onClose, onSendMessage }) {
  const [windows, setWindows] = useState({
    JARVIS: { x: 50, y: 50, tab: 'activity' },
    FRIDAY: { x: 200, y: 150, tab: 'activity' },
    VERONICA: { x: 350, y: 250, tab: 'activity' },
  });
  const [dragging, setDragging] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const containerRef = useRef(null);
  const windowRefs = useRef({});

  const handleMouseDown = useCallback((e, agentId) => {
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    setDragOffset({
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    });
    setDragging(agentId);
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!dragging || !containerRef.current) return;
      
      const containerRect = containerRef.current.getBoundingClientRect();
      const newX = Math.max(0, Math.min(e.clientX - containerRect.left - dragOffset.x, containerRect.width - 300));
      const newY = Math.max(0, Math.min(e.clientY - containerRect.top - dragOffset.y, containerRect.height - 300));
      
      setWindows(prev => ({
        ...prev,
        [dragging]: { ...prev[dragging], x: newX, y: newY },
      }));
    };

    const handleMouseUp = () => {
      setDragging(null);
    };

    if (dragging) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [dragging, dragOffset]);

  const [messageAnimations, setMessageAnimations] = useState({});

  const addMessageAnimation = (agentId, messageId) => {
    setMessageAnimations(prev => ({ ...prev, [messageId]: true }));
    setTimeout(() => {
      setMessageAnimations(prev => ({ ...prev, [messageId]: false }));
    }, 1000);
  };

  return (
    <div style={styles.overlay}>
      <div ref={containerRef} style={styles.container}>
        {/* SVG for connector lines */}
        <svg style={styles.svg}>
          <defs>
            <filter id="glow">
              <feGaussianBlur stdDeviation="3" result="coloredBlur"/>
              <feMerge>
                <feMergeNode in="coloredBlur"/>
                <feMergeNode in="SourceGraphic"/>
              </feMerge>
            </filter>
            <marker id="arrowhead" markerWidth="10" markerHeight="7" refX="9" refY="3.5" orient="auto">
              <polygon points="0 0, 10 3.5, 0 7" fill="var(--c)"/>
            </marker>
          </defs>
          
          {/* Connector between JARVIS and FRIDAY */}
          <line 
            x1={windows.JARVIS.x + 280} 
            y1={windows.JARVIS.y + 40} 
            x2={windows.FRIDAY.x} 
            y2={windows.FRIDAY.y + 40}
            stroke="var(--c)"
            strokeWidth="2"
            strokeDasharray="5,5"
            filter="url(#glow)"
            style={styles.connector}
          />
          
          {/* Connector between FRIDAY and VERONICA */}
          <line 
            x1={windows.FRIDAY.x + 280} 
            y1={windows.FRIDAY.y + 40} 
            x2={windows.VERONICA.x} 
            y2={windows.VERONICA.y + 40}
            stroke="var(--p)"
            strokeWidth="2"
            strokeDasharray="5,5"
            filter="url(#glow)"
            style={styles.connector}
          />
          
          {/* Connector between JARVIS and VERONICA */}
          <line 
            x1={windows.JARVIS.x + 280} 
            y1={windows.JARVIS.y + 120} 
            x2={windows.VERONICA.x} 
            y2={windows.VERONICA.y + 120}
            stroke="var(--g)"
            strokeWidth="2"
            strokeDasharray="5,5"
            filter="url(#glow)"
            style={styles.connector}
          />
        </svg>

        {/* Agent windows */}
        {Object.entries(agents).map(([agentId, agent]) => {
          const win = windows[agentId];
          const agentMsgs = messages[agentId] || [];
          const latestMsg = agentMsgs[agentMsgs.length - 1];
          
          return (
            <div
              key={agentId}
              ref={el => windowRefs.current[agentId] = el}
              style={{
                ...styles.window,
                left: win.x,
                top: win.y,
                borderColor: agent.color,
              }}
            >
              {/* Title bar */}
              <div
                onMouseDown={(e) => handleMouseDown(e, agentId)}
                style={{
                  ...styles.titleBar,
                  background: agent.color,
                }}
              >
                <span style={styles.title}>{agentId}</span>
                <span style={styles.role}>{agent.role}</span>
                <button onClick={onClose} style={styles.closeButton}>×</button>
              </div>
              
              {/* Tabs */}
              <div style={styles.tabs}>
                <button
                  onClick={() => setWindows(prev => ({ ...prev, [agentId]: { ...prev[agentId], tab: 'activity' } }))}
                  style={{
                    ...styles.tab,
                    background: win.tab === 'activity' ? 'var(--t3)' : 'transparent',
                  }}
                >
                  Activity
                </button>
                <button
                  onClick={() => setWindows(prev => ({ ...prev, [agentId]: { ...prev[agentId], tab: 'chat' } }))}
                  style={{
                    ...styles.tab,
                    background: win.tab === 'chat' ? 'var(--t3)' : 'transparent',
                  }}
                >
                  Chat
                </button>
              </div>
              
              {/* Content */}
              <div style={styles.content}>
                {win.tab === 'activity' ? (
                  <div style={styles.activityFeed}>
                    {agentMsgs.slice(-5).map((msg) => (
                      <div
                        key={msg.id}
                        style={{
                          ...styles.activityItem,
                          borderLeftColor: msg.role === 'user' ? 'var(--a)' : agent.color,
                        }}
                      >
                        <span style={styles.activityRole}>{msg.role}</span>
                        <span style={styles.activityContent}>
                          {msg.content.substring(0, 100)}{msg.content.length > 100 ? '...' : ''}
                        </span>
                      </div>
                    ))}
                    {thinking === agentId && (
                      <div style={{ ...styles.activityItem, borderLeftColor: agent.color }}>
                        <span style={styles.activityRole}>thinking</span>
                        <span style={styles.thinkingDots}>...</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <div style={styles.chatContent}>
                    {agentMsgs.slice(-3).map((msg) => (
                      <div
                        key={msg.id}
                        style={{
                          ...styles.chatBubble,
                          background: msg.role === 'user' ? 'var(--t3)' : agent.color + '30',
                          alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                        }}
                      >
                        {msg.content.substring(0, 80)}{msg.content.length > 80 ? '...' : ''}
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              {/* Current task bar */}
              <div style={styles.taskBar}>
                {latestMsg ? (
                  <span style={styles.taskText}>
                    {latestMsg.content.substring(0, 50)}{latestMsg.content.length > 50 ? '...' : ''}
                  </span>
                ) : (
                  <span style={styles.taskText}>Ready</span>
                )}
                {thinking === agentId && <span style={{ ...styles.statusDot, background: agent.color }} />}
              </div>
            </div>
          );
        })}
      </div>
      
      <div style={styles.backdrop} onClick={onClose} />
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
    zIndex: 1000,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    background: 'rgba(0, 0, 0, 0.5)',
    backdropFilter: 'blur(4px)',
  },
  container: {
    position: 'relative',
    width: '100%',
    height: '100%',
    zIndex: 1,
  },
  svg: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    pointerEvents: 'none',
  },
  connector: {
    animation: 'dash 1s linear infinite',
  },
  window: {
    position: 'absolute',
    width: '300px',
    height: '280px',
    background: 'var(--bg)',
    border: '1px solid',
    borderRadius: '8px',
    overflow: 'hidden',
    display: 'flex',
    flexDirection: 'column',
    boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
  },
  titleBar: {
    display: 'flex',
    alignItems: 'center',
    padding: '8px 12px',
    cursor: 'move',
    gap: '8px',
  },
  title: {
    fontWeight: 'bold',
    color: 'var(--bg)',
    fontSize: '12px',
  },
  role: {
    flex: 1,
    color: 'var(--bg)',
    fontSize: '10px',
    opacity: 0.8,
  },
  closeButton: {
    background: 'transparent',
    border: 'none',
    color: 'var(--bg)',
    fontSize: '16px',
    cursor: 'pointer',
    padding: '0 4px',
  },
  tabs: {
    display: 'flex',
    background: 'var(--b)',
    borderBottom: '1px solid var(--t3)',
  },
  tab: {
    flex: 1,
    padding: '6px',
    border: 'none',
    background: 'transparent',
    color: 'var(--t)',
    fontSize: '10px',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  content: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
  },
  activityFeed: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  activityItem: {
    padding: '6px 8px',
    background: 'var(--b)',
    borderRadius: '4px',
    borderLeft: '2px solid',
    fontSize: '10px',
  },
  activityRole: {
    fontWeight: 'bold',
    color: 'var(--t2)',
    marginRight: '6px',
  },
  activityContent: {
    color: 'var(--t)',
  },
  thinkingDots: {
    color: 'var(--g)',
    animation: 'blink 1s infinite',
  },
  chatContent: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
  },
  chatBubble: {
    padding: '8px 10px',
    borderRadius: '8px',
    fontSize: '10px',
    maxWidth: '80%',
  },
  taskBar: {
    display: 'flex',
    alignItems: 'center',
    padding: '6px 10px',
    background: 'var(--b)',
    borderTop: '1px solid var(--t3)',
    gap: '8px',
  },
  taskText: {
    flex: 1,
    fontSize: '9px',
    color: 'var(--t2)',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  statusDot: {
    width: '6px',
    height: '6px',
    borderRadius: '50%',
    animation: 'pulse 1s infinite',
  },
};

const styleSheet = document.createElement('style');
styleSheet.textContent = `
  @keyframes dash {
    to { stroke-dashoffset: -10; }
  }
  @keyframes blink {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  @keyframes pulse {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.5; }
  }
`;
document.head.appendChild(styleSheet);