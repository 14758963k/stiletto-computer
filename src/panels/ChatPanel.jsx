import React, { useState, useRef, useEffect } from 'react';
import { AGENTS } from '../agents';
import { agentColors } from '../utils/themes';

function parseMarkdown(text) {
  // Simple markdown parsing
  let result = text;
  
  // Code blocks
  result = result.replace(/```(\w*)\n([\s\S]*?)```/g, (_, lang, code) => {
    return `<pre style="background: var(--b); padding: 12px; border-radius: 4px; overflow-x: auto; border: 1px solid var(--t3);"><code>${escapeHtml(code.trim())}</code></pre>`;
  });
  
  // Inline code
  result = result.replace(/`([^`]+)`/g, '<code style="background: var(--b); padding: 2px 6px; border-radius: 3px; font-family: JetBrains Mono, monospace; font-size: 0.9em;">$1</code>');
  
  // Bold
  result = result.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  
  // Italic
  result = result.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  
  // Headers
  result = result.replace(/^### (.+)$/gm, '<h3 style="margin: 12px 0 8px; color: var(--c); font-size: 14px;">$1</h3>');
  result = result.replace(/^## (.+)$/gm, '<h2 style="margin: 16px 0 10px; color: var(--c); font-size: 16px;">$1</h2>');
  result = result.replace(/^# (.+)$/gm, '<h1 style="margin: 20px 0 12px; color: var(--c); font-size: 18px;">$1</h1>');
  
  // Lists
  result = result.replace(/^- (.+)$/gm, '<li style="margin-left: 16px;">$1</li>');
  result = result.replace(/^(\d+)\. (.+)$/gm, '<li style="margin-left: 16px;">$2</li>');
  
  // Links
  result = result.replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener" style="color: var(--c);">$1</a>');
  
  // Line breaks
  result = result.replace(/\n\n/g, '</p><p style="margin: 8px 0;">');
  result = result.replace(/\n/g, '<br/>');
  
  // Wrap in paragraphs
  if (!result.startsWith('<')) {
    result = `<p style="margin: 8px 0;">${result}</p>`;
  }
  
  return result;
}

function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

export default function ChatPanel({ activeAgent, messages, thinking, onSendMessage, onAgentChange }) {
  const [input, setInput] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, thinking]);

  const handleSend = () => {
    if (input.trim()) {
      onSendMessage(input);
      setInput('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div style={styles.container}>
      {/* Agent selector */}
      <div style={styles.agentSelector}>
        {Object.keys(AGENTS).map((agentId) => (
          <button
            key={agentId}
            onClick={() => onAgentChange(agentId)}
            style={{
              ...styles.agentButton,
              background: activeAgent === agentId ? agentColors[agentId] : 'transparent',
              color: activeAgent === agentId ? 'var(--bg)' : agentColors[agentId],
              borderColor: agentColors[agentId],
            }}
          >
            {agentId}
          </button>
        ))}
      </div>

      {/* Messages */}
      <div style={styles.messages}>
        {messages.length === 0 && (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>◎</div>
            <div>Send a message to {activeAgent}</div>
            <div style={styles.emptyHint}>
              Try: "Hello, what can you help me with?"
            </div>
          </div>
        )}
        
        {messages.map((msg) => (
          <div
            key={msg.id}
            style={{
              ...styles.message,
              alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
            }}
          >
            <div style={{
              ...styles.messageBubble,
              background: msg.role === 'user' 
                ? 'var(--c)' 
                : `${agentColors[activeAgent]}20`,
              borderColor: msg.role === 'user' 
                ? 'var(--c)' 
                : agentColors[activeAgent],
            }}>
              <div
                style={styles.messageContent}
                dangerouslySetInnerHTML={{ __html: parseMarkdown(msg.content) }}
              />
            </div>
            <div style={styles.messageMeta}>
              {msg.role === 'user' ? 'You' : activeAgent} • {new Date(msg.timestamp).toLocaleTimeString()}
            </div>
          </div>
        ))}

        {/* Thinking indicator */}
        {thinking === activeAgent && (
          <div style={styles.message}>
            <div style={{
              ...styles.thinkingBubble,
              borderColor: agentColors[activeAgent],
            }}>
              <div style={styles.thinkingDots}>
                <span>◎</span>
                <span>◎</span>
                <span>◎</span>
              </div>
              <span style={styles.thinkingText}>thinking...</span>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div style={styles.inputArea}>
        <textarea
          ref={inputRef}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message ${activeAgent}...`}
          style={styles.input}
          rows={1}
        />
        <button onClick={handleSend} style={styles.sendButton}>
          ▶
        </button>
      </div>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    height: '100%',
    gap: '12px',
  },
  agentSelector: {
    display: 'flex',
    gap: '8px',
  },
  agentButton: {
    padding: '6px 14px',
    border: '1px solid',
    borderRadius: '20px',
    fontSize: '11px',
    fontWeight: 'bold',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: '"JetBrains Mono", monospace',
  },
  messages: {
    flex: 1,
    overflow: 'auto',
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    padding: '8px',
  },
  emptyState: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    height: '100%',
    color: 'var(--t2)',
    gap: '12px',
    textAlign: 'center',
  },
  emptyIcon: {
    fontSize: '48px',
    opacity: 0.3,
  },
  emptyHint: {
    fontSize: '12px',
    opacity: 0.6,
  },
  message: {
    display: 'flex',
    flexDirection: 'column',
    maxWidth: '80%',
  },
  messageBubble: {
    padding: '12px 16px',
    borderRadius: '12px',
    border: '1px solid',
    borderBottomLeftRadius: '4px',
  },
  messageContent: {
    fontSize: '13px',
    lineHeight: '1.5',
    color: 'var(--t)',
    fontFamily: '"JetBrains Mono", monospace',
  },
  messageMeta: {
    fontSize: '10px',
    color: 'var(--t2)',
    marginTop: '4px',
    paddingLeft: '12px',
  },
  thinkingBubble: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '12px 16px',
    borderRadius: '12px',
    border: '1px solid',
    borderBottomLeftRadius: '4px',
    background: 'var(--b)',
  },
  thinkingDots: {
    display: 'flex',
    gap: '4px',
  },
  thinkingText: {
    color: 'var(--t2)',
    fontSize: '12px',
    fontStyle: 'italic',
  },
  inputArea: {
    display: 'flex',
    gap: '8px',
    padding: '8px',
    background: 'var(--b)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
  },
  input: {
    flex: 1,
    padding: '10px 12px',
    background: 'transparent',
    border: 'none',
    color: 'var(--t)',
    fontSize: '13px',
    fontFamily: '"JetBrains Mono", monospace',
    resize: 'none',
    outline: 'none',
  },
  sendButton: {
    padding: '10px 16px',
    background: 'var(--c)',
    border: 'none',
    borderRadius: '6px',
    color: 'var(--bg)',
    fontSize: '14px',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};