import React, { useState } from 'react';
import { DEFAULT_PROVIDERS, PROVIDER_ORDER, testProvider } from '../utils/aiProviders';

const PROVIDER_ICONS = {
  puter: '◈',
  ollama: '◎',
  groq: '▣',
  openrouter: '◉',
  together: '◐',
  mistral: '▦',
  nvidia: '◫',
  anthropic: '◆',
  openai: '◇',
};

export default function AISettingsPanel({ configs, onSave }) {
  const [testing, setTesting] = useState({});
  const [testResults, setTestResults] = useState({});
  const [activeProvider, setActiveProvider] = useState('puter');

  const handleToggle = (providerId) => {
    const current = configs[providerId] || {};
    onSave(providerId, { ...current, enabled: !current.enabled });
  };

  const handleApiKeyChange = (providerId, value) => {
    const current = configs[providerId] || {};
    onSave(providerId, { ...current, apiKey: value });
  };

  const handleModelChange = (providerId, value) => {
    const current = configs[providerId] || {};
    onSave(providerId, { ...current, model: value });
  };

  const handleEndpointChange = (providerId, value) => {
    const current = configs[providerId] || {};
    onSave(providerId, { ...current, endpoint: value });
  };

  const handleTest = async (providerId) => {
    setTesting(prev => ({ ...prev, [providerId]: true }));
    setTestResults(prev => ({ ...prev, [providerId]: null }));
    
    const result = await testProvider(providerId, configs[providerId] || {});
    
    setTestResults(prev => ({ ...prev, [providerId]: result }));
    setTesting(prev => ({ ...prev, [providerId]: false }));
  };

  const provider = DEFAULT_PROVIDERS[activeProvider];
  const config = configs[activeProvider] || {};
  const isTestable = !provider.needsScript && (provider.free || config.apiKey);

  return (
    <div style={styles.container}>
      {/* Provider list */}
      <div style={styles.providerList}>
        <div style={styles.listTitle}>AI Providers</div>
        {PROVIDER_ORDER.map((providerId) => {
          const p = DEFAULT_PROVIDERS[providerId];
          const c = configs[providerId] || {};
          const isActive = activeProvider === providerId;
          
          return (
            <div
              key={providerId}
              onClick={() => setActiveProvider(providerId)}
              style={{
                ...styles.providerItem,
                background: isActive ? 'var(--t3)' : 'transparent',
                borderColor: c.enabled ? p.free ? 'var(--g)' : 'var(--c)' : 'transparent',
              }}
            >
              <span style={{ ...styles.providerIcon, color: p.free ? 'var(--g)' : 'var(--c)' }}>
                {PROVIDER_ICONS[providerId]}
              </span>
              <span style={styles.providerName}>{p.name}</span>
              <span style={{
                ...styles.freeBadge,
                background: p.free ? 'var(--g)' : 'var(--t2)',
              }}>
                {p.free ? 'FREE' : 'PAID'}
              </span>
              <div
                style={{
                  ...styles.enabledToggle,
                  background: c.enabled ? 'var(--g)' : 'var(--t3)',
                }}
                onClick={(e) => {
                  e.stopPropagation();
                  handleToggle(providerId);
                }}
              >
                <div style={{
                  ...styles.enabledKnob,
                  left: c.enabled ? '16px' : '2px',
                }} />
              </div>
            </div>
          );
        })}
      </div>

      {/* Provider config */}
      <div style={styles.configPanel}>
        <div style={styles.configHeader}>
          <span style={styles.configIcon}>{PROVIDER_ICONS[activeProvider]}</span>
          <div>
            <div style={styles.configTitle}>{provider.name}</div>
            <div style={styles.configDesc}>{provider.description}</div>
          </div>
        </div>

        {/* Enable toggle */}
        <div style={styles.configField}>
          <label style={styles.fieldLabel}>Enable Provider</label>
          <div
            style={{
              ...styles.bigToggle,
              background: config.enabled ? 'var(--g)' : 'var(--t3)',
            }}
            onClick={() => handleToggle(activeProvider)}
          >
            <div style={{
              ...styles.bigToggleKnob,
              left: config.enabled ? '44px' : '4px',
            }} />
            <span style={styles.bigToggleLabel}>
              {config.enabled ? 'Enabled' : 'Disabled'}
            </span>
          </div>
        </div>

        {/* API Key (if needed) */}
        {provider.call !== DEFAULT_PROVIDERS.puter.call && 
         provider.call !== DEFAULT_PROVIDERS.ollama.call && (
          <div style={styles.configField}>
            <label style={styles.fieldLabel}>API Key</label>
            <input
              type="password"
              value={config.apiKey || ''}
              onChange={(e) => handleApiKeyChange(activeProvider, e.target.value)}
              placeholder={provider.free ? 'Required for this provider' : 'Enter API key'}
              style={styles.input}
            />
          </div>
        )}

        {/* Model */}
        <div style={styles.configField}>
          <label style={styles.fieldLabel}>Model</label>
          <input
            type="text"
            value={config.model || ''}
            onChange={(e) => handleModelChange(activeProvider, e.target.value)}
            placeholder={`Default: ${provider.defaultModel || 'auto'}`}
            style={styles.input}
          />
        </div>

        {/* Endpoint (for Ollama) */}
        {activeProvider === 'ollama' && (
          <div style={styles.configField}>
            <label style={styles.fieldLabel}>Endpoint</label>
            <input
              type="text"
              value={config.endpoint || ''}
              onChange={(e) => handleEndpointChange(activeProvider, e.target.value)}
              placeholder="http://localhost:11434"
              style={styles.input}
            />
          </div>
        )}

        {/* Test button */}
        <div style={styles.configField}>
          <button
            onClick={() => handleTest(activeProvider)}
            disabled={testing[activeProvider] || !isTestable}
            style={{
              ...styles.testButton,
              opacity: testing[activeProvider] || !isTestable ? 0.5 : 1,
            }}
          >
            {testing[activeProvider] ? 'Testing...' : 'Test Connection'}
          </button>
          
          {testResults[activeProvider] && (
            <div style={{
              ...styles.testResult,
              background: testResults[activeProvider].success ? 'var(--g)20' : 'var(--r)20',
              borderColor: testResults[activeProvider].success ? 'var(--g)' : 'var(--r)',
            }}>
              {testResults[activeProvider].success ? (
                <>
                  <span style={styles.testSuccess}>✓ Success</span>
                  <span style={styles.testResponse}>
                    {testResults[activeProvider].response?.substring(0, 100)}...
                  </span>
                </>
              ) : (
                <>
                  <span style={styles.testError}>✗ Error</span>
                  <span style={styles.testResponse}>
                    {testResults[activeProvider].error}
                  </span>
                </>
              )}
            </div>
          )}
        </div>

        {/* Info */}
        <div style={styles.infoBox}>
          <div style={styles.infoTitle}>About this provider:</div>
          <ul style={styles.infoList}>
            <li>Rate limits may apply</li>
            <li>Some models require API keys</li>
            <li>Fallback chain: tries providers in order until one works</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'grid',
    gridTemplateColumns: '280px 1fr',
    gap: '20px',
    height: '100%',
    overflow: 'hidden',
  },
  providerList: {
    background: 'var(--b)',
    borderRadius: '12px',
    padding: '16px',
    border: '1px solid var(--t3)',
    overflow: 'auto',
  },
  listTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--c)',
    marginBottom: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  providerItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    padding: '10px 12px',
    borderRadius: '8px',
    border: '1px solid',
    cursor: 'pointer',
    marginBottom: '6px',
    transition: 'all 0.2s',
  },
  providerIcon: {
    fontSize: '16px',
  },
  providerName: {
    flex: 1,
    fontSize: '12px',
    color: 'var(--t)',
  },
  freeBadge: {
    padding: '2px 6px',
    borderRadius: '4px',
    fontSize: '9px',
    fontWeight: 'bold',
    color: 'var(--bg)',
  },
  enabledToggle: {
    position: 'relative',
    width: '28px',
    height: '14px',
    borderRadius: '7px',
    cursor: 'pointer',
  },
  enabledKnob: {
    position: 'absolute',
    top: '1px',
    width: '10px',
    height: '12px',
    background: 'var(--bg)',
    borderRadius: '50%',
    transition: 'all 0.2s',
  },
  configPanel: {
    background: 'var(--b)',
    borderRadius: '12px',
    padding: '20px',
    border: '1px solid var(--t3)',
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '20px',
  },
  configHeader: {
    display: 'flex',
    alignItems: 'center',
    gap: '16px',
    paddingBottom: '16px',
    borderBottom: '1px solid var(--t3)',
  },
  configIcon: {
    fontSize: '32px',
    color: 'var(--c)',
  },
  configTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: 'var(--t)',
    fontFamily: '"Syne", sans-serif',
  },
  configDesc: {
    fontSize: '12px',
    color: 'var(--t2)',
    marginTop: '4px',
  },
  configField: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
  },
  fieldLabel: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--t2)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  input: {
    padding: '10px 12px',
    background: 'var(--bg)',
    border: '1px solid var(--t3)',
    borderRadius: '6px',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  bigToggle: {
    position: 'relative',
    display: 'flex',
    alignItems: 'center',
    padding: '12px 16px',
    borderRadius: '8px',
    cursor: 'pointer',
    gap: '12px',
  },
  bigToggleKnob: {
    position: 'relative',
    width: '40px',
    height: '24px',
    background: 'var(--bg)',
    borderRadius: '12px',
    transition: 'all 0.2s',
  },
  bigToggleLabel: {
    color: 'var(--bg)',
    fontWeight: 'bold',
    fontSize: '12px',
  },
  testButton: {
    padding: '10px 20px',
    background: 'var(--c)',
    border: 'none',
    borderRadius: '6px',
    color: 'var(--bg)',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
    transition: 'all 0.2s',
  },
  testResult: {
    padding: '12px',
    borderRadius: '6px',
    border: '1px solid',
    fontSize: '12px',
  },
  testSuccess: {
    color: 'var(--g)',
    fontWeight: 'bold',
    marginRight: '8px',
  },
  testError: {
    color: 'var(--r)',
    fontWeight: 'bold',
    marginRight: '8px',
  },
  testResponse: {
    color: 'var(--t2)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  infoBox: {
    padding: '16px',
    background: 'var(--bg)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
    marginTop: 'auto',
  },
  infoTitle: {
    fontSize: '11px',
    fontWeight: 'bold',
    color: 'var(--t2)',
    marginBottom: '8px',
  },
  infoList: {
    margin: 0,
    paddingLeft: '20px',
    fontSize: '11px',
    color: 'var(--t2)',
    lineHeight: '1.8',
  },
};