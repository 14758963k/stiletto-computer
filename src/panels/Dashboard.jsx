import React, { useState } from 'react';
import { AGENTS } from '../agents';
import { agentColors } from '../utils/themes';

export default function Dashboard({
  busMessages,
  memoryItems,
  agentMessages,
  terminalOutput,
  terminalConnected,
  agentsOnline,
  skillsActive,
  onSendMessage,
}) {
  const [dashboardInput, setDashboardInput] = useState('');

  const handleSend = () => {
    if (dashboardInput.trim()) {
      onSendMessage(dashboardInput);
      setDashboardInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={styles.dashboard}>
      {/* Stat cards */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{busMessages.length}</div>
          <div style={styles.statLabel}>Bus Messages</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{memoryItems.length}</div>
          <div style={styles.statLabel}>Memory Keys</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{agentsOnline}</div>
          <div style={styles.statLabel}>Agents Online</div>
        </div>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{skillsActive}</div>
          <div style={styles.statLabel}>Skills Active</div>
        </div>
      </div>

      <div style={styles.mainGrid}>
        {/* Message bus feed */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>Message Bus</span>
            <span style={styles.statusDot} />
          </div>
          <div style={styles.busFeed}>
            {busMessages.slice(-20).map((msg, idx) => (
              <div
                key={msg.id || idx}
                style={{
                  ...styles.busMessage,
                  borderLeftColor: msg.agentColor || 'var(--t3)',
                }}
              >
                <span style={{ ...styles.busAgent, color: msg.agentColor || 'var(--t2)' }}>
                  {msg.agentId}
                </span>
                <span style={styles.busContent}>
                  {msg.content.substring(0, 80)}{msg.content.length > 80 ? '...' : ''}
                </span>
              </div>
            ))}
            {busMessages.length === 0 && (
              <div style={styles.emptyState}>No messages yet</div>
            )}
          </div>
        </div>

        {/* Mini terminal */}
        <div style={styles.section}>
          <div style={styles.sectionHeader}>
            <span style={styles.sectionTitle}>Mini Terminal</span>
            <span style={{
              ...styles.statusDot,
              background: terminalConnected ? 'var(--g)' : 'var(--r)',
            }} />
          </div>
          <div style={styles.miniTerminal}>
            {terminalOutput.slice(-10).map((line, idx) => (
              <div
                key={idx}
                style={{
                  ...styles.terminalLine,
                  color: line.type === 'stderr' ? 'var(--r)' : 'var(--t)',
                }}
              >
                {line.type === 'command' && <span style={styles.prompt}>$ </span>}
                {line.content || line.data}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick input */}
      <div style={styles.quickInput}>
        <input
          type="text"
          value={dashboardInput}
          onChange={(e) => setDashboardInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Quick command..."
          style={styles.input}
        />
        <button onClick={handleSend} style={styles.sendButton}>▶</button>
      </div>
    </div>
  );
}

const styles = {
  dashboard: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
  },
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(4, 1fr)',
    gap: '12px',
  },
  statCard: {
    background: 'var(--b)',
    borderRadius: '8px',
    padding: '16px',
    textAlign: 'center',
    border: '1px solid var(--t3)',
  },
  statValue: {
    fontSize: '28px',
    fontWeight: 'bold',
    color: 'var(--c)',
    fontFamily: '"Syne", sans-serif',
  },
  statLabel: {
    fontSize: '10px',
    color: 'var(--t2)',
    marginTop: '4px',
    textTransform: 'uppercase',
    fontFamily: '"JetBrains Mono", monospace',
  },
  mainGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '16px',
    flex: 1,
    minHeight: 0,
  },
  section: {
    background: 'var(--b)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  sectionHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '10px 12px',
    borderBottom: '1px solid var(--t3)',
  },
  sectionTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--t)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    background: 'var(--g)',
  },
  busFeed: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
  },
  busMessage: {
    padding: '6px 8px',
    borderLeft: '2px solid',
    marginBottom: '4px',
    borderRadius: '0 4px 4px 0',
    background: 'var(--bg)',
  },
  busAgent: {
    fontWeight: 'bold',
    fontSize: '10px',
    marginRight: '8px',
  },
  busContent: {
    fontSize: '11px',
    color: 'var(--t2)',
  },
  emptyState: {
    color: 'var(--t2)',
    textAlign: 'center',
    padding: '20px',
    fontSize: '12px',
  },
  miniTerminal: {
    flex: 1,
    overflow: 'auto',
    padding: '8px',
    background: 'var(--bg)',
    fontFamily: '"JetBrains Mono", monospace',
    fontSize: '11px',
  },
  terminalLine: {
    whiteSpace: 'pre-wrap',
    wordBreak: 'break-all',
  },
  prompt: {
    color: 'var(--g)',
  },
  quickInput: {
    display: 'flex',
    gap: '8px',
  },
  input: {
    flex: 1,
    padding: '10px 12px',
    background: 'var(--b)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  sendButton: {
    padding: '10px 20px',
    background: 'var(--c)',
    border: 'none',
    borderRadius: '4px',
    color: 'var(--bg)',
    fontSize: '14px',
    cursor: 'pointer',
  },
};