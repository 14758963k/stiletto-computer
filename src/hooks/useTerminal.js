import { useState, useEffect, useRef, useCallback } from 'react';

const TERMINAL_WS_URL = 'ws://localhost:3001';
const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_DELAY = 3000;

let wsInstance = null;
let onOutputCallback = null;
let onConnectCallback = null;
let onDisconnectCallback = null;
let onErrorCallback = null;
let reconnectAttempts = 0;

export function initTerminal(onOutput, onConnect, onDisconnect, onError) {
  onOutputCallback = onOutput;
  onConnectCallback = onConnect;
  onDisconnectCallback = onDisconnect;
  onErrorCallback = onError;
  connect();
}

function connect() {
  if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
    return;
  }
  
  try {
    wsInstance = new WebSocket(TERMINAL_WS_URL);
    
    wsInstance.onopen = () => {
      console.log('[Terminal] Connected');
      reconnectAttempts = 0;
      if (onConnectCallback) onConnectCallback();
      
      // Request buffer on connect
      wsInstance.send(JSON.stringify({ type: 'getBuffer' }));
    };
    
    wsInstance.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data);
        
        if (msg.type === 'buffer') {
          if (onOutputCallback) onOutputCallback(msg.data);
        } else if (msg.type === 'stdout' || msg.type === 'stderr' || msg.type === 'system' || msg.type === 'command') {
          if (onOutputCallback) onOutputCallback({ type: msg.type, content: msg.data, timestamp: Date.now() });
        }
      } catch (e) {
        console.error('[Terminal] Parse error:', e);
      }
    };
    
    wsInstance.onclose = () => {
      console.log('[Terminal] Disconnected');
      if (onDisconnectCallback) onDisconnectCallback();
      
      if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        reconnectAttempts++;
        console.log(`[Terminal] Reconnecting (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})...`);
        setTimeout(connect, RECONNECT_DELAY);
      } else {
        if (onErrorCallback) onErrorCallback(new Error('Max reconnection attempts reached'));
      }
    };
    
    wsInstance.onerror = (error) => {
      console.error('[Terminal] Error:', error);
      if (onErrorCallback) onErrorCallback(error);
    };
  } catch (e) {
    console.error('[Terminal] Connection error:', e);
    if (onErrorCallback) onErrorCallback(e);
  }
}

export function sendTerminalCommand(command) {
  if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
    wsInstance.send(JSON.stringify({ type: 'command', command }));
    return true;
  } else {
    console.warn('[Terminal] Not connected');
    return false;
  }
}

export function getTerminalBuffer() {
  if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
    wsInstance.send(JSON.stringify({ type: 'getBuffer' }));
  }
}

export function clearTerminal() {
  if (wsInstance && wsInstance.readyState === WebSocket.OPEN) {
    wsInstance.send(JSON.stringify({ type: 'clear' }));
  }
}

export function disconnectTerminal() {
  if (wsInstance) {
    wsInstance.close();
    wsInstance = null;
  }
}

// Hook version for React components
export function useTerminal(onOutput) {
  const [connected, setConnected] = useState(false);
  const [output, setOutput] = useState([]);
  
  useEffect(() => {
    const handleOutput = (data) => {
      setOutput(prev => {
        const newOutput = Array.isArray(data) 
          ? [...prev.slice(-500), ...data]
          : [...prev.slice(-500), data];
        return newOutput;
      });
      if (onOutput) onOutput(data);
    };
    
    initTerminal(handleOutput, () => setConnected(true), () => setConnected(false));
    
    return () => {
      // Don't disconnect on unmount to persist connection
    };
  }, [onOutput]);
  
  const sendCommand = useCallback((cmd) => sendTerminalCommand(cmd), []);
  const clear = useCallback(() => clearTerminal(), []);
  
  return { output, connected, sendCommand, clear };
}