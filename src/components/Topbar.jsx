import React, { useState, useRef, useEffect } from 'react';
import { agentColors } from '../utils/themes';
import { AGENTS } from '../agents';

export default function Topbar({
  currentTheme,
  themes,
  activeAgent,
  onThemeChange,
  onAgentChange,
  onOpenAgentWindows,
  onToggleErrorConsole,
  currentTime,
  hasErrors,
}) {
  const [showThemePicker, setShowThemePicker] = useState(false);
  const themeRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (themeRef.current && !themeRef.current.contains(e.target)) {
        setShowThemePicker(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      second: '2-digit',
      hour12: false 
    });
  };

  return (
    <div style={styles.topbar}>
      {/* Logo */}
      <div style={styles.logo}>
        <span style={styles.logoIcon}>◈</span>
        <span style={styles.logoText}>STILETTO</span>
      </div>
      
      {/* Agent pills */}
      <div style={styles.agentPills}>
        {Object.keys(AGENTS).map((agentId) => (
          <button
            key={agentId}
            onClick={() => onAgentChange(agentId)}
            style={{
              ...styles.agentPill,
              background: activeAgent === agentId ? agentColors[agentId] : 'transparent',
              color: activeAgent === agentId ? 'var(--bg)' : agentColors[agentId],
              borderColor: agentColors[agentId],
              boxShadow: activeAgent === agentId ? `0 0 10px ${agentColors[agentId]}40` : 'none',
            }}
          >
            {agentId}
          </button>
        ))}
      </div>
      
      {/* Controls */}
      <div style={styles.controls}>
        {/* Agent windows button */}
        <button 
          onClick={onOpenAgentWindows}
          style={styles.controlButton}
          title="Open Agent Windows"
        >
          ⊞
        </button>
        
        {/* Theme picker */}
        <div ref={themeRef} style={styles.themePickerWrapper}>
          <button 
            onClick={() => setShowThemePicker(!showThemePicker)}
            style={styles.controlButton}
            title="Theme"
          >
            ◑
          </button>
          
          {showThemePicker && (
            <div style={styles.themeDropdown}>
              {themes.map((theme) => (
                <button
                  key={theme}
                  onClick={() => {
                    onThemeChange(theme);
                    setShowThemePicker(false);
                  }}
                  style={{
                    ...styles.themeOption,
                    background: currentTheme === theme ? 'var(--t3)' : 'transparent',
                  }}
                >
                  {theme}
                </button>
              ))}
            </div>
          )}
        </div>
        
        {/* Error console */}
        <button 
          onClick={onToggleErrorConsole}
          style={{
            ...styles.controlButton,
            color: hasErrors ? 'var(--r)' : 'var(--t2)',
            animation: hasErrors ? 'pulse 2s infinite' : 'none',
          }}
          title="Error Console"
        >
          ⬛
        </button>
        
        {/* Clock */}
        <div style={styles.clock}>
          {formatTime(currentTime)}
        </div>
      </div>
      
      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.5; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  topbar: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: '42px',
    padding: '0 12px',
    background: 'var(--b)',
    borderBottom: '1px solid var(--t3)',
    gap: '16px',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  logoIcon: {
    fontSize: '20px',
    color: 'var(--c)',
  },
  logoText: {
    fontSize: '14px',
    fontWeight: 'bold',
    color: 'var(--c)',
    fontFamily: '"Syne", sans-serif',
    letterSpacing: '2px',
  },
  agentPills: {
    display: 'flex',
    gap: '8px',
  },
  agentPill: {
    padding: '4px 12px',
    borderRadius: '4px',
    border: '1px solid',
    fontSize: '11px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: '"JetBrains Mono", monospace',
  },
  controls: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
  },
  controlButton: {
    width: '32px',
    height: '32px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    background: 'transparent',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t2)',
    fontSize: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  themePickerWrapper: {
    position: 'relative',
  },
  themeDropdown: {
    position: 'absolute',
    top: '100%',
    right: 0,
    marginTop: '4px',
    background: 'var(--b)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    padding: '4px',
    zIndex: 100,
    minWidth: '150px',
  },
  themeOption: {
    display: 'block',
    width: '100%',
    padding: '8px 12px',
    border: 'none',
    borderRadius: '2px',
    color: 'var(--t)',
    fontSize: '12px',
    textAlign: 'left',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
  },
  clock: {
    fontSize: '12px',
    color: 'var(--t2)',
    fontFamily: '"JetBrains Mono", monospace',
    minWidth: '70px',
    textAlign: 'right',
  },
};