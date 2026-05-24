import React, { useState, useRef, useEffect } from 'react';

export default function VoicePanel({ voices, selectedVoice, onVoiceChange, isListening, onToggleListening, onSpeak }) {
  const [transcript, setTranscript] = useState('');
  const [testText, setTestText] = useState('Hello, I am STILETTO COMPUTER. How can I assist you today?');
  const [isSpeaking, setIsSpeaking] = useState(false);
  const transcriptRef = useRef(null);

  useEffect(() => {
    if (window.SpeechRecognition || window.webkitSpeechRecognition) {
      // Supported
    }
  }, []);

  const handleVoiceChange = (e) => {
    const voice = voices.find(v => v.name === e.target.value);
    if (voice) {
      onVoiceChange(voice);
    }
  };

  const handleTestSpeak = () => {
    if (!testText || isSpeaking) return;
    
    if (!window.speechSynthesis) {
      alert('Speech synthesis not supported');
      return;
    }

    setIsSpeaking(true);
    
    const utterance = new SpeechSynthesisUtterance(testText);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }
    utterance.rate = 1;
    utterance.pitch = 1;
    utterance.volume = 1;
    
    utterance.onend = () => setIsSpeaking(false);
    utterance.onerror = () => setIsSpeaking(false);
    
    window.speechSynthesis.speak(utterance);
  };

  const handleStopSpeaking = () => {
    window.speechSynthesis?.cancel();
    setIsSpeaking(false);
  };

  const handleStopListening = () => {
    if (window.__currentRecognizer) {
      window.__currentRecognizer.stop();
    }
    onToggleListening();
  };

  return (
    <div style={styles.container}>
      {/* Voice selector */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Voice Selection</div>
        <div style={styles.voiceList}>
          <select
            value={selectedVoice?.name || ''}
            onChange={handleVoiceChange}
            style={styles.voiceSelect}
          >
            {voices.length === 0 ? (
              <option value="">Loading voices...</option>
            ) : (
              voices.map((voice) => (
                <option key={voice.name} value={voice.name}>
                  {voice.name} ({voice.lang})
                </option>
              ))
            )}
          </select>
        </div>
        {selectedVoice && (
          <div style={styles.voiceInfo}>
            <span style={styles.voiceLabel}>Selected:</span>
            <span style={styles.voiceName}>{selectedVoice.name}</span>
          </div>
        )}
      </div>

      {/* Continuous listening */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Continuous Listening</div>
        <div style={styles.controlRow}>
          <button
            onClick={isListening ? handleStopListening : onToggleListening}
            style={{
              ...styles.listenButton,
              background: isListening ? 'var(--r)' : 'var(--g)',
              animation: isListening ? 'pulse 1.5s infinite' : 'none',
            }}
          >
            {isListening ? '■ Stop' : '● Start'}
          </button>
          <span style={styles.hint}>
            {isListening 
              ? 'Listening... Speak to send to active agent'
              : 'Click to start voice recognition'
            }
          </span>
        </div>
      </div>

      {/* Live transcript */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Live Transcript</div>
        <div ref={transcriptRef} style={styles.transcript}>
          {transcript || 'Your voice input will appear here...'}
        </div>
      </div>

      {/* Test speech */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Test Speech</div>
        <textarea
          value={testText}
          onChange={(e) => setTestText(e.target.value)}
          style={styles.testInput}
          rows={3}
          placeholder="Enter text to test voice synthesis..."
        />
        <div style={styles.controlRow}>
          <button
            onClick={isSpeaking ? handleStopSpeaking : handleTestSpeak}
            style={{
              ...styles.speakButton,
              background: isSpeaking ? 'var(--r)' : 'var(--c)',
            }}
          >
            {isSpeaking ? '■ Stop' : '▶ Speak'}
          </button>
          <div style={styles.voiceSettings}>
            <label style={styles.settingLabel}>
              Rate: 
              <input 
                type="range" 
                min="0.5" 
                max="2" 
                step="0.1" 
                defaultValue="1"
                style={styles.rangeInput}
              />
            </label>
          </div>
        </div>
      </div>

      {/* Browser voices debug */}
      <div style={styles.section}>
        <div style={styles.sectionTitle}>Available Voices ({voices.length})</div>
        <div style={styles.voiceGrid}>
          {voices.slice(0, 20).map((voice) => (
            <div
              key={voice.name}
              style={{
                ...styles.voiceChip,
                background: selectedVoice?.name === voice.name ? 'var(--c)' : 'var(--t3)',
                color: selectedVoice?.name === voice.name ? 'var(--bg)' : 'var(--t)',
              }}
              onClick={() => onVoiceChange(voice)}
            >
              {voice.name.split(' ')[0]}
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes pulse {
          0%, 100% { opacity: 1; }
          50% { opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}

const styles = {
  container: {
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
    height: '100%',
    overflow: 'auto',
  },
  section: {
    padding: '16px',
    background: 'var(--b)',
    borderRadius: '8px',
    border: '1px solid var(--t3)',
  },
  sectionTitle: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--c)',
    marginBottom: '12px',
    fontFamily: '"JetBrains Mono", monospace',
  },
  voiceList: {
    marginBottom: '12px',
  },
  voiceSelect: {
    width: '100%',
    padding: '10px 12px',
    background: 'var(--bg)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
    cursor: 'pointer',
  },
  voiceInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '8px 12px',
    background: 'var(--bg)',
    borderRadius: '4px',
  },
  voiceLabel: {
    fontSize: '11px',
    color: 'var(--t2)',
  },
  voiceName: {
    fontSize: '11px',
    color: 'var(--g)',
    fontWeight: 'bold',
  },
  controlRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  listenButton: {
    padding: '12px 24px',
    border: 'none',
    borderRadius: '30px',
    color: 'var(--bg)',
    fontSize: '14px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
    transition: 'all 0.2s',
  },
  speakButton: {
    padding: '10px 20px',
    border: 'none',
    borderRadius: '6px',
    color: 'var(--bg)',
    fontSize: '12px',
    fontWeight: 'bold',
    cursor: 'pointer',
    fontFamily: '"JetBrains Mono", monospace',
    transition: 'all 0.2s',
  },
  hint: {
    fontSize: '11px',
    color: 'var(--t2)',
  },
  transcript: {
    padding: '12px',
    background: 'var(--bg)',
    borderRadius: '4px',
    fontSize: '12px',
    color: 'var(--t)',
    fontFamily: '"JetBrains Mono", monospace',
    minHeight: '60px',
    fontStyle: 'italic',
  },
  testInput: {
    width: '100%',
    padding: '10px 12px',
    background: 'var(--bg)',
    border: '1px solid var(--t3)',
    borderRadius: '4px',
    color: 'var(--t)',
    fontSize: '12px',
    fontFamily: '"JetBrains Mono", monospace',
    resize: 'vertical',
    marginBottom: '12px',
  },
  voiceSettings: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
  },
  settingLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '11px',
    color: 'var(--t2)',
  },
  rangeInput: {
    width: '80px',
    accentColor: 'var(--c)',
  },
  voiceGrid: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '6px',
  },
  voiceChip: {
    padding: '4px 10px',
    borderRadius: '12px',
    fontSize: '10px',
    cursor: 'pointer',
    transition: 'all 0.2s',
    fontFamily: '"JetBrains Mono", monospace',
  },
};