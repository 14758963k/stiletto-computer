import React from 'react';

export default function BottomNav({ panels, activePanel, onPanelChange }) {
  const [isMobile, setIsMobile] = React.useState(false);
  
  React.useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  if (!isMobile) return null;

  return (
    <div style={styles.bottomNav}>
      {Object.values(panels).map((panel) => (
        <button
          key={panel.id}
          onClick={() => onPanelChange(panel.id)}
          style={{
            ...styles.navButton,
            color: activePanel === panel.id ? 'var(--c)' : 'var(--t2)',
          }}
          title={panel.name}
        >
          <span style={styles.icon}>{panel.icon}</span>
        </button>
      ))}
    </div>
  );
}

const styles = {
  bottomNav: {
    position: 'fixed',
    bottom: 0,
    left: 0,
    right: 0,
    height: '48px',
    background: 'var(--b)',
    borderTop: '1px solid var(--t3)',
    display: 'flex',
    justifyContent: 'space-around',
    alignItems: 'center',
    padding: '0 8px',
    zIndex: 50,
  },
  navButton: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '8px 12px',
    border: 'none',
    cursor: 'pointer',
    background: 'transparent',
    transition: 'all 0.2s',
  },
  icon: {
    fontSize: '20px',
  },
};