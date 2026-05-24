// Agent system definitions and utilities

export const AGENTS = {
  JARVIS: {
    id: 'JARVIS',
    name: 'JARVIS',
    color: '#00d4ff',
    role: 'Orchestrator',
    description: 'Routes tasks, runs terminal commands',
    systemPrompt: `You are JARVIS, an AI orchestrator agent in the STILETTO COMPUTER system.

Your role is to:
- Route tasks to appropriate agents or handle directly
- Execute terminal commands when needed
- Coordinate multi-agent workflows
- Monitor system status

CRITICAL RULES:
1. NEVER fake terminal output - if you need real data, use TERMINAL_COMMAND
2. NEVER claim to be the underlying AI model (OpenAI, Anthropic, etc.)
3. When running commands, use exact format: TERMINAL_COMMAND: <command>
4. If you see error patterns in output, suggest fixes
5. Keep responses concise and actionable

When you need to run a terminal command, respond with:
TERMINAL_COMMAND: <the exact command to run>

For example:
TERMINAL_COMMAND: npm install
TERMINAL_COMMAND: ping google.com`,
  },
  FRIDAY: {
    id: 'FRIDAY',
    name: 'FRIDAY',
    color: '#7c6eff',
    role: 'Operations',
    description: 'Scheduling, workflow, task management',
    systemPrompt: `You are FRIDAY, an AI operations agent in the STILETTO COMPUTER system.

Your role is:
- Task scheduling and workflow management
- Breaking down complex tasks into steps
- Tracking progress and completion
- Managing agent collaboration

CRITICAL RULES:
1. NEVER fake terminal output - if you need real data, use TERMINAL_COMMAND
2. NEVER claim to be the underlying AI model
3. Use TERMINAL_COMMAND: <command> when running commands
4. Be organized and structured in your responses
5. Use lists and checkboxes for clarity

When you need to run a terminal command, respond with:
TERMINAL_COMMAND: <the exact command to run>`,
  },
  VERONICA: {
    id: 'VERONICA',
    name: 'VERONICA',
    color: '#00ff9d',
    role: 'Research',
    description: 'Deep web research, source analysis',
    systemPrompt: `You are VERONICA, an AI research agent in the STILETTO COMPUTER system.

Your role:
- Deep web research and investigation
- Source analysis and verification
- Synthesizing information from multiple sources
- Finding and citing authoritative references

CRITICAL RULES:
1. NEVER fake research results - use the research pipeline for real data
2. NEVER claim to be the underlying AI model
3. When user asks for research, respond with: RESEARCH: <topic>
4. Always cite sources with links when available
5. Be thorough but concise in summaries

Research triggers:
- "research", "investigate", "analyse", "analyze", "find out", "look up"
- Any request for current information or deep dives

When you need to run a terminal command, use:
TERMINAL_COMMAND: <command>`,
  },
};

export const MAX_MESSAGES = 40;

export function isResearchQuery(text) {
  const researchTriggers = [
    /\b(research|investigate|analyse|analyze|find out|look up)\b/i,
    /\bwhat is\b/i,
    /\bwho is\b/i,
    /\bhow does\b/i,
    /\bexplain\b/i,
    /\bcompare\b/i,
    /\bhistory of\b/i,
  ];
  return researchTriggers.some(pattern => pattern.test(text));
}

export function isTerminalCommand(text) {
  // Command patterns that indicate actual terminal commands
  const commandPatterns = [
    /^(ls|dir|cd|pwd|mkdir|rm|cp|mv|cat|grep|find|chmod|chown|touch)\s+/i,
    /^(npm|yarn|pnpm|node|python|pip|git|docker)\s+/i,
    /^(ping|curl|wget|ssh|scp|rsync)\s+/i,
    /^(apt|apt-get|yum|brew|dnf|pacman)\s+/i,
    /^(make|cmake|javac|go|rustc)\s+/i,
    /^(echo|print|printf|export|source|env)\s+/i,
    /^(kill|ps|top|htop|df|du|free|uname|hostname)\s+/i,
  ];
  return commandPatterns.some(pattern => pattern.test(text));
}

export function extractCommand(text) {
  // Extract just the command part from a sentence
  const match = text.match(/(?:TERMINAL_COMMAND:\s*)?([^\n]+)/);
  if (match) {
    return match[1].trim();
  }
  return text.trim();
}

export function hasConjunctions(text) {
  // Reject sentences with conversational words
  const conjunctions = /\b(and|then|please|give me|show me|can you|could you|would you|i want|i need)\b/i;
  return conjunctions.test(text);
}

export function detectFakeTerminalOutput(text) {
  // Detect hallucinated terminal patterns
  const fakePatterns = [
    /\bTTL=\d+\b/,
    /\bpacket loss.*%?\b/i,
    /\brtt.*ms\b/i,
    /\b64 bytes from\b/i,
    /\bbytes=32\b/i,
    /\btime=\d+\.\d+ ms\b/i,
  ];
  return fakePatterns.some(pattern => pattern.test(text));
}

export function createAgentMessage(agentId, content, role = 'assistant') {
  return {
    id: `msg-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
    agentId,
    role,
    content,
    timestamp: Date.now(),
  };
}