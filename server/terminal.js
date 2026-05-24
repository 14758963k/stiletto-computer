import { spawn } from 'child_process';
import { WebSocketServer } from 'ws';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import http from 'http';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const PORT = 3001;
const ROOT_DIR = join(__dirname, '..');

// Create HTTP server for health check
const server = http.createServer((req, res) => {
  if (req.url === '/health') {
    res.writeHead(200, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify({ status: 'ok', timestamp: Date.now() }));
  } else {
    res.writeHead(404);
    res.end('Not Found');
  }
});

// Create WebSocket server
const wss = new WebSocketServer({ server });

// Terminal buffer for AI to read
const terminalBuffer = [];
const MAX_BUFFER_SIZE = 500;

function addToBuffer(type, content, timestamp = Date.now()) {
  terminalBuffer.push({ type, content, timestamp });
  if (terminalBuffer.length > MAX_BUFFER_SIZE) {
    terminalBuffer.shift();
  }
}

wss.on('connection', (ws, req) => {
  console.log('[Terminal] Client connected');

  const shell = process.platform === 'win32' ? 'cmd.exe' : '/bin/bash';
  const shellArgs = process.platform === 'win32' ? ['/c'] : ['-c'];
  
  const child = spawn(shell, [...shellArgs, `cd "${ROOT_DIR}" && exec ${process.platform === 'win32' ? 'cmd.exe' : '/bin/bash'}`], {
    cwd: ROOT_DIR,
    env: { ...process.env, TERM: 'xterm-256color' },
    stdio: ['pipe', 'pipe', 'pipe']
  });

  let isFirstCommand = true;

  // Handle stdout
  child.stdout.on('data', (data) => {
    const cleanOutput = data.toString().replace(/\x1b\[[0-9;]*m/g, '');
    addToBuffer('stdout', cleanOutput);
    
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ type: 'stdout', data: cleanOutput }));
    }
  });

  // Handle stderr
  child.stderr.on('data', (data) => {
    const cleanOutput = data.toString().replace(/\x1b\[[0-9;]*m/g, '');
    addToBuffer('stderr', cleanOutput);
    
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ type: 'stderr', data: cleanOutput }));
    }
  });

  // Handle exit
  child.on('exit', (code) => {
    const msg = `\n[Process exited with code ${code}]\n`;
    addToBuffer('system', msg);
    
    if (ws.readyState === ws.OPEN) {
      ws.send(JSON.stringify({ type: 'system', data: msg }));
    }
  });

  // Handle messages from client
  ws.on('message', (message) => {
    try {
      const msg = JSON.parse(message.toString());
      
      if (msg.type === 'command') {
        const cmd = msg.command.trim();
        if (!cmd) return;
        
        if (isFirstCommand) {
          isFirstCommand = false;
        } else {
          child.stdin.write('\n');
        }
        
        addToBuffer('command', cmd);
        child.stdin.write(cmd + '\n');
        
        if (ws.readyState === ws.OPEN) {
          ws.send(JSON.stringify({ type: 'command', data: cmd }));
        }
      } else if (msg.type === 'resize') {
        // Handle resize if needed
      } else if (msg.type === 'getBuffer') {
        if (ws.readyState === ws.OPEN) {
          ws.send(JSON.stringify({ type: 'buffer', data: terminalBuffer }));
        }
      } else if (msg.type === 'clear') {
        terminalBuffer.length = 0;
        if (child) {
          child.stdin.write('clear\n');
        }
      }
    } catch (err) {
      console.error('[Terminal] Error parsing message:', err);
    }
  });

  // Handle disconnect
  ws.on('close', () => {
    console.log('[Terminal] Client disconnected');
    child.kill();
  });

  ws.on('error', (err) => {
    console.error('[Terminal] WebSocket error:', err);
    child.kill();
  });
});

server.listen(PORT, () => {
  console.log(`[Terminal Server] Running on ws://localhost:${PORT}`);
});