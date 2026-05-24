import React from 'react';

export default function Sidebar({ panels, activePanel, onPanelChange }) {
  return (
    <div style={styles.sidebar}>
      {Object.values(panels).map((panel) => (
        <button
          key={panel.id}
          onClick={() => onPanelChange(panel.id)}
          style={{
            ...styles.sidebarButton,
            background: activePanel === panel.id ? 'var(--t3)' : 'transparent',
            color: activePanel === panel.id ? 'var(--c)' : 'var(--t2)',
          }}
          title={panel.name}
        >
          <span style={styles.icon}>{panel.icon}</span>
          <span style={styles.label}>{panel.name}</span>
        </button>
      ))}
    </div>
  );
}

const styles = {
  sidebar: {
    width: '44px',
    background: 'var(--b)',
    borderRight: '1px solid var(--t3)',
    display: 'flex',
    flexDirection: 'column',
    padding: '8px 0',
    gap: '4px',
  },
  sidebarButton: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 4px',
    border: 'none',
    cursor: 'pointer',
    transition: 'all 0.2s',
    gap: '2px',
  },
  icon: {
    fontSize: '18px',
  },
  label: {
    fontSize: '8px',
    writingMode: 'vertical-rl',
    textOrientation: 'mixed',
    transform: 'rotate(180deg)',
    fontFamily: '"JetBrains Mono", monospace',
  },
};