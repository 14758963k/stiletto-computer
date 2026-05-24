import React, { useState, useEffect, useCallback, useRef, useMemo } from 'react';
import { themes, loadSavedTheme, applyTheme } from './utils/themes';
import { agentColors } from './utils/themes';
import { AGENTS, createAgentMessage, isTerminalCommand, extractCommand, isResearchQuery } from './agents';
import { callAI, PROVIDER_ORDER } from './utils/aiProviders';
import { getAllMemory, setMemory, deleteMemory } from './utils/memory';
import Topbar from './components/Topbar';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import Dashboard from './panels/Dashboard';
import ChatPanel from './panels/ChatPanel';
import TerminalPanel from './panels/TerminalPanel';
import BrowserPanel from './panels/BrowserPanel';
import MemoryPanel from './panels/MemoryPanel';
import VoicePanel from './panels/VoicePanel';
import SkillsPanel from './panels/SkillsPanel';
import AISettingsPanel from './panels/AISettingsPanel';
import AgentWindows from './components/AgentWindows';
import ErrorConsole from './components/ErrorConsole';
import ResearchPanel from './panels/ResearchPanel';
import { getTerminalBuffer, sendTerminalCommand, initTerminal } from './hooks/useTerminal';

const PANELS = {
  dashboard: { id: 'dashboard', name: 'Dashboard', icon: '◈' },
  chat: { id: 'chat', name: 'Chat', icon: '◎' },
  terminal: { id: 'terminal', name: 'Terminal', icon: '▣' },
  browser: { id: 'browser', name: 'Browser', icon: '⊕' },
  memory: { id: 'memory', name: 'Memory', icon: '◉' },
  voice: { id: 'voice', name: 'Voice', icon: '◐' },
  skills: { id: 'skills', name: 'Skills', icon: '⚙' },
  research: { id: 'research', name: 'Research', icon: '◎' },
  settings: { id: 'settings', name: 'AI Settings', icon: '◻' },
};

export default function App() {
  // Theme state
  const [currentTheme, setCurrentTheme] = useState(() => loadSavedTheme());
  
  // Panel state
  const [activePanel, setActivePanel] = useState('dashboard');
  
  // Agent state
  const [activeAgent, setActiveAgent] = useState('JARVIS');
  const [agentMessages, setAgentMessages] = useState({
    JARVIS: [],
    FRIDAY: [],
    VERONICA: [],
  });
  const [agentThinking, setAgentThinking] = useState(null);
  const [busMessages, setBusMessages] = useState([]);
  
  // Terminal state
  const [terminalOutput, setTerminalOutput] = useState([]);
  const [terminalConnected, setTerminalConnected] = useState(false);
  const [terminalRetryCount, setTerminalRetryCount] = useState(0);
  
  // Browser state
  const [browserUrl, setBrowserUrl] = useState('https://www.wikipedia.org');
  const [browserTab, setBrowserTab] = useState(null);
  
  // Memory state
  const [memoryItems, setMemoryItems] = useState([]);
  
  // Voice state
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);
  const [isListening, setIsListening] = useState(false);
  
  // Skills state
  const [activeSkills, setActiveSkills] = useState([]);
  
  // Research state
  const [researchQuery, setResearchQuery] = useState('');
  
  // AI settings state
  const [providerConfigs, setProviderConfigs] = useState(() => {
    const saved = localStorage.getItem('stiletto-ai-configs');
    return saved ? JSON.parse(saved) : {};
  });
  
  // UI state
  const [showAgentWindows, setShowAgentWindows] = useState(false);
  const [showErrorConsole, setShowErrorConsole] = useState(false);
  const [errors, setErrors] = useState([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  
  // Terminal reference
  const terminalWsRef = useRef(null);
  const terminalRetryRef = useRef(null);
  
  // Boot guard
  const bootedRef = useRef(false);

  // Load saved theme on mount
  useEffect(() => {
    const savedTheme = loadSavedTheme();
    setCurrentTheme(savedTheme);
  }, []);

  // Clock update
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Initialize terminal connection
  useEffect(() => {
    initTerminal(
      (output) => {
        setTerminalOutput(prev => [...prev.slice(-500), ...output]);
        setTerminalConnected(true);
      },
      (output) => {
        setTerminalOutput(prev => [...prev.slice(-500), output]);
      },
      () => setTerminalConnected(false),
      () => {
        setTerminalRetryCount(c => c + 1);
      }
    );
  }, []);

  // Load memory on mount
  useEffect(() => {
    if (bootedRef.current) return;
    bootedRef.current = true;
    
    getAllMemory().then(items => {
      setMemoryItems(items);
    });
    
    // Initialize provider configs
    const saved = localStorage.getItem('stiletto-ai-configs');
    if (saved) {
      try {
        setProviderConfigs(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load AI configs:', e);
      }
    }
    
    window.__stilettoBooted = true;
  }, []);

  // Load voices
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis?.getVoices() || [];
      setVoices(availableVoices);
      if (availableVoices.length > 0 && !selectedVoice) {
        setSelectedVoice(availableVoices[0]);
      }
    };
    
    loadVoices();
    const interval = setInterval(loadVoices, 200);
    setTimeout(() => clearInterval(interval), 10000);
    
    if (window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
    }
  }, [selectedVoice]);

  // Add error to console
  const addError = useCallback((error, context = '') => {
    setErrors(prev => [...prev.slice(-50), {
      id: Date.now(),
      error: error.toString(),
      context,
      timestamp: new Date().toISOString(),
    }]);
  }, []);

  // Toggle theme
  const toggleTheme = useCallback((themeName) => {
    applyTheme(themeName);
    setCurrentTheme(themeName);
  }, []);

  // Send message to agent
  const sendToAgent = useCallback(async (message, targetAgent = null) => {
    const agentId = targetAgent || activeAgent;
    const agent = AGENTS[agentId];
    
    // Add user message
    const userMsg = createAgentMessage(agentId, message, 'user');
    setAgentMessages(prev => ({
      ...prev,
      [agentId]: [...prev[agentId].slice(-MAX_MESSAGES + 1), userMsg],
    }));
    
    // Add to bus
    setBusMessages(prev => [...prev.slice(-99), {
      ...userMsg,
      agentId: 'USER',
      agentColor: '#ffffff',
    }]);
    
    // Check for terminal command
    if (isTerminalCommand(message)) {
      const cmd = extractCommand(message);
      sendTerminalCommand(cmd);
      return;
    }
    
    // Check for research triggers (VERONICA)
    if (isResearchQuery(message) && agentId === 'VERONICA') {
      setResearchQuery(message);
      setActivePanel('research');
      return;
    }
    
    // Set thinking state
    setAgentThinking(agentId);
    
    // Build messages for AI
    const skillPrompts = activeSkills.map(skill => getSkillPrompt(skill)).filter(Boolean);
    const messages = [
      { role: 'system', content: agent.systemPrompt + (skillPrompts.length ? '\n\nActive Skills:\n' + skillPrompts.join('\n') : '') },
      ...agentMessages[agentId].slice(-MAX_MESSAGES + 1).map(m => ({
        role: m.role,
        content: m.content,
      })),
      { role: 'user', content: message },
    ];
    
    try {
      const result = await callAI(messages, {
        providerOrder: PROVIDER_ORDER,
        providerConfigs,
        onProviderError: (provider, error) => addError(error, `AI Provider: ${provider}`),
      });
      
      if (result.success) {
        let content = result.content;
        
        // Check for terminal command in response
        const cmdMatch = content.match(/TERMINAL_COMMAND:\s*(.+)/i);
        if (cmdMatch) {
          const cmd = cmdMatch[1].trim();
          sendTerminalCommand(cmd);
          content = content.replace(/TERMINAL_COMMAND:\s*.+/i, '').trim();
        }
        
        // Add agent response
        const agentMsg = createAgentMessage(agentId, content);
        setAgentMessages(prev => ({
          ...prev,
          [agentId]: [...prev[agentId].slice(-MAX_MESSAGES + 1), userMsg, agentMsg],
        }));
        
        // Add to bus
        setBusMessages(prev => [...prev.slice(-99), {
          ...agentMsg,
          agentId,
          agentColor: agent.color,
        }]);
      } else {
        addError(result.error, 'AI Response');
        const errorMsg = createAgentMessage(agentId, `Error: ${result.error}`);
        setAgentMessages(prev => ({
          ...prev,
          [agentId]: [...prev[agentId].slice(-MAX_MESSAGES + 1), userMsg, errorMsg],
        }));
      }
    } catch (error) {
      addError(error.message, 'Agent Communication');
    } finally {
      setAgentThinking(null);
    }
  }, [activeAgent, agentMessages, activeSkills, providerConfigs, addError]);

  // Memory operations
  const addMemory = useCallback(async (key, value) => {
    await setMemory(key, value, activeAgent);
    const items = await getAllMemory();
    setMemoryItems(items);
  }, [activeAgent]);

  const removeMemory = useCallback(async (key) => {
    await deleteMemory(key);
    const items = await getAllMemory();
    setMemoryItems(items);
  }, []);

  // Toggle skill
  const toggleSkill = useCallback((skill) => {
    setActiveSkills(prev => 
      prev.includes(skill) 
        ? prev.filter(s => s !== skill)
        : [...prev, skill]
    );
  }, []);

  // Save provider config
  const saveProviderConfig = useCallback((providerId, config) => {
    setProviderConfigs(prev => {
      const updated = { ...prev, [providerId]: { ...prev[providerId], ...config } };
      localStorage.setItem('stiletto-ai-configs', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Speak text
  const speak = useCallback((text) => {
    if (!window.speechSynthesis || !selectedVoice) return;
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = selectedVoice;
    window.speechSynthesis.speak(utterance);
  }, [selectedVoice]);

  // Toggle voice listening
  const toggleListening = useCallback(() => {
    if (!window.speechSynthesis) return;
    
    if (isListening) {
      window.speechSynthesis.cancel();
      setIsListening(false);
    } else {
      const recognition = window.webkitSpeechRecognition || window.SpeechRecognition;
      if (!recognition) {
        addError('Speech recognition not supported', 'Voice');
        return;
      }
      
      const recognizer = new recognition();
      recognizer.continuous = true;
      recognizer.interimResults = true;
      
      recognizer.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');
        
        if (event.results[event.results.length - 1].isFinal) {
          sendToAgent(transcript, activeAgent);
        }
      };
      
      recognizer.onerror = (event) => {
        addError(event.error, 'Speech Recognition');
        setIsListening(false);
      };
      
      recognizer.start();
      setIsListening(true);
      window.__currentRecognizer = recognizer;
    }
  }, [isListening, activeAgent, sendToAgent, addError]);

  // Render active panel
  const renderPanel = () => {
    switch (activePanel) {
      case 'dashboard':
        return (
          <Dashboard
            busMessages={busMessages}
            memoryItems={memoryItems}
            agentMessages={agentMessages}
            terminalOutput={terminalOutput.slice(-20)}
            terminalConnected={terminalConnected}
            agentsOnline={3}
            skillsActive={activeSkills.length}
            onSendMessage={sendToAgent}
          />
        );
      case 'chat':
        return (
          <ChatPanel
            activeAgent={activeAgent}
            messages={agentMessages[activeAgent]}
            thinking={agentThinking}
            onSendMessage={sendToAgent}
            onAgentChange={setActiveAgent}
          />
        );
      case 'terminal':
        return (
          <TerminalPanel
            output={terminalOutput}
            connected={terminalConnected}
            onSendCommand={sendTerminalCommand}
          />
        );
      case 'browser':
        return (
          <BrowserPanel
            url={browserUrl}
            onUrlChange={setBrowserUrl}
          />
        );
      case 'memory':
        return (
          <MemoryPanel
            items={memoryItems}
            onAdd={addMemory}
            onDelete={removeMemory}
          />
        );
      case 'voice':
        return (
          <VoicePanel
            voices={voices}
            selectedVoice={selectedVoice}
            onVoiceChange={setSelectedVoice}
            isListening={isListening}
            onToggleListening={toggleListening}
            onSpeak={speak}
          />
        );
      case 'skills':
        return (
          <SkillsPanel
            activeSkills={activeSkills}
            onToggleSkill={toggleSkill}
          />
        );
      case 'research':
        return (
          <ResearchPanel
            query={researchQuery}
            onClose={() => {
              setActivePanel('chat');
              setResearchQuery('');
            }}
          />
        );
      case 'settings':
        return (
          <AISettingsPanel
            configs={providerConfigs}
            onSave={saveProviderConfig}
          />
        );
      default:
        return null;
    }
  };

  const isMobile = typeof window !== 'undefined' && window.innerWidth < 768;

  return (
    <div style={styles.container}>
      {/* Topbar */}
      <Topbar
        currentTheme={currentTheme}
        themes={Object.keys(themes)}
        activeAgent={activeAgent}
        onThemeChange={toggleTheme}
        onAgentChange={setActiveAgent}
        onOpenAgentWindows={() => setShowAgentWindows(true)}
        onToggleErrorConsole={() => setShowErrorConsole(!showErrorConsole)}
        currentTime={currentTime}
        hasErrors={errors.length > 0}
      />
      
      {/* Main content */}
      <div style={styles.mainContent}>
        {/* Sidebar - desktop only */}
        {!isMobile && (
          <Sidebar
            panels={PANELS}
            activePanel={activePanel}
            onPanelChange={setActivePanel}
          />
        )}
        
        {/* Panel content */}
        <div style={styles.panelContent}>
          {renderPanel()}
        </div>
      </div>
      
      {/* Bottom nav - mobile only */}
      {isMobile && (
        <BottomNav
          panels={PANELS}
          activePanel={activePanel}
          onPanelChange={setActivePanel}
        />
      )}
      
      {/* Agent windows overlay */}
      {showAgentWindows && (
        <AgentWindows
          agents={AGENTS}
          messages={agentMessages}
          thinking={agentThinking}
          onClose={() => setShowAgentWindows(false)}
          onSendMessage={sendToAgent}
        />
      )}
      
      {/* Error console */}
      {showErrorConsole && (
        <ErrorConsole
          errors={errors}
          onClose={() => setShowErrorConsole(false)}
        />
      )}
    </div>
  );
}

// Helper functions
function getSkillPrompt(skill) {
  const prompts = {
    'UI/UX Pro Max': `You have expertise in UI/UX design. Focus on: visual hierarchy, user experience, accessibility, responsive design, and modern design patterns.`,
    'Research Intelligence': `You have expertise in research methodology. Focus on: source verification, fact-checking, data synthesis, and presenting findings clearly.`,
    'Code Assistant': `You have expertise in software development. Focus on: clean code, best practices, performance optimization, and maintainability.`,
    'Social Media': `You have expertise in social media. Focus on: engagement, content strategy, platform-specific optimization, and audience analysis.`,
  };
  return prompts[skill];
}

// Styles
const MAX_MESSAGES = 40;

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100vh',
    background: 'var(--bg)',
    color: 'var(--t)',
    fontFamily: '"JetBrains Mono", monospace',
    overflow: 'hidden',
  },
  mainContent: {
    display: 'flex',
    flex: 1,
    overflow: 'hidden',
  },
  panelContent: {
    flex: 1,
    overflow: 'auto',
    padding: '12px',
  },
};