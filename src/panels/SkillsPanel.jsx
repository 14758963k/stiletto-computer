import React from 'react';

const SKILLS = [
  {
    id: 'UI/UX Pro Max',
    name: 'UI/UX Pro Max',
    description: 'Expertise in user interface design, visual hierarchy, and user experience optimization',
    icon: '◈',
    color: '#00d4ff',
  },
  {
    id: 'Research Intelligence',
    name: 'Research Intelligence',
    description: 'Advanced research methodology, source verification, and data synthesis',
    icon: '◎',
    color: '#7c6eff',
  },
  {
    id: 'Code Assistant',
    name: 'Code Assistant',
    description: 'Software development best practices, clean code patterns, and optimization',
    icon: '▣',
    color: '#00ff9d',
  },
  {
    id: 'Social Media',
    name: 'Social Media',
    description: 'Content strategy, engagement optimization, and platform analytics',
    icon: '◉',
    color: '#ffb700',
  },
];

export default function SkillsPanel({ activeSkills, onToggleSkill }) {
  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>Skills System</div>
        <div style={styles.subtitle}>
          Toggle skills to inject expertise into agent responses
        </div>
      </div>

      <div style={styles.grid}>
        {SKILLS.map((skill) => {
          const isActive = activeSkills.includes(skill.id);
          return (
            <div
              key={skill.id}
              style={{
                ...styles.card,
                borderColor: isActive ? skill.color : 'var(--t3)',
                boxShadow: isActive ? `0 0 20px ${skill.color}40` : 'none',
              }}
            >
              <div style={styles.cardHeader}>
                <span style={{ ...styles.icon, color: skill.color }}>{skill.icon}</span>
                <span style={styles.name}>{skill.name}</span>
                <div
                  style={{
                    ...styles.toggle,
                    background: isActive ? skill.color : 'var(--t3)',
                  }}
                  onClick={() => onToggleSkill(skill.id)}
                >
                  <div
                    style={{
                      ...styles.toggleKnob,
                      left: isActive ? '20px' : '2px',
                    }}
                  />
                </div>
              </div>
              
              <p style={styles.description}>{skill.description}</p>
              
              <div style={styles.cardFooter}>
                <span style={{ ...styles.status, color: isActive ? 'var(--g)' : 'var(--t2)' }}>
                  {isActive ? '● Active' : '○ Inactive'}
                </span>
                {isActive && (
                  <span style={styles.injectedBadge}>Injected into prompts</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div style={styles.info}>
        <div style={styles.infoIcon}>ℹ</div>
        <div style={styles.infoText}>
          Active skills are appended to each agent's system prompt, providing domain-specific
          knowledge and expertise. Toggle skills on/off to customize agent behavior for different tasks.
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
    height: '100%',
    overflow: 'auto',
  },
  header: {
    textAlign: 'center',
    padding: '20px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: 'var(--c)',
    fontFamily: '"Syne", sans-serif',
    letterSpacing: '2px',
  },
  subtitle: {
    fontSize: '12px',
    color: 'var(--t2)',
    marginTop: '8px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '16px',
  },
  card: {
    padding: '16px',
    background: 'var(--b)',
    borderRadius: '12px',
    border: '1px solid',
    transition: 'all 0.3s',
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '12px',
  },
  icon: {
    fontSize: '20px',
  },
  name: {
    flex: 1,
    fontSize: '14px',
    fontWeight: 'bold',
    color: 'var(--t)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  toggle: {
    position: 'relative',
    width: '40px',
    height: '20px',
    borderRadius: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  toggleKnob: {
    position: 'absolute',
    top: '2px',
    width: '16px',
    height: '16px',
    background: 'var(--bg)',
    borderRadius: '50%',
    transition: 'all 0.2s',
  },
  description: {
    fontSize: '12px',
    color: 'var(--t2)',
    lineHeight: '1.5',
    margin: '0 0 12px',
  },
  cardFooter: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: '12px',
    borderTop: '1px solid var(--t3)',
  },
  status: {
    fontSize: '11px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  injectedBadge: {
    fontSize: '9px',
    padding: '2px 6px',
    background: 'var(--g)',
    color: 'var(--bg)',
    borderRadius: '8px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  info: {
    display: 'flex',
    gap: '12px',
    padding: '16px',
    background: 'var(--b)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
  },
  infoIcon: {
    fontSize: '20px',
    color: 'var(--c)',
  },
  infoText: {
    fontSize: '12px',
    color: 'var(--t2)',
    lineHeight: '1.6',
  },
};