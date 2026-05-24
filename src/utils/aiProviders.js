// AI Provider configurations and calls

const DEFAULT_PROVIDERS = {
  puter: {
    name: 'Puter.js',
    description: 'Free, no API key required',
    free: true,
    needsScript: true,
    call: async (messages, model = 'gpt-4o') => {
      const response = await fetch('https://api.puter.com/v1/chat/completions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
          stream: false,
        }),
      });
      if (!response.ok) throw new Error(`Puter API error: ${response.status}`);
      const data = await response.json();
      return data.choices[0].message.content;
    },
  },
  ollama: {
    name: 'Ollama',
    description: 'Free local AI (localhost:11434)',
    free: true,
    defaultEndpoint: 'http://localhost:11434',
    call: async (messages, model = 'llama3', endpoint) => {
      const baseUrl = endpoint || 'http://localhost:11434';
      const response = await fetch(`${baseUrl}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          model,
          messages,
          stream: false,
        }),
      });
      if (!response.ok) throw new Error(`Ollama error: ${response.status}`);
      const data = await response.json();
      return data.message.content;
    },
  },
  groq: {
    name: 'Groq',
    description: 'Free tier available (console.groq.com)',
    free: true,
    call: async (messages, model = 'llama-3.3-70b-versatile', apiKey) => {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
        }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(`Groq error: ${err.error?.message || response.status}`);
      }
      const data = await response.json();
      return data.choices[0].message.content;
    },
  },
  openrouter: {
    name: 'OpenRouter',
    description: 'Free models available (openrouter.ai)',
    free: true,
    call: async (messages, model = 'anthropic/claude-3-haiku', apiKey) => {
      const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
          'HTTP-Referer': window.location.origin,
          'X-Title': 'Stiletto Computer',
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
        }),
      });
      if (!response.ok) {
        const err = await response.json();
        throw new Error(`OpenRouter error: ${err.error?.message || response.status}`);
      }
      const data = await response.json();
      return data.choices[0].message.content;
    },
  },
  together: {
    name: 'Together AI',
    description: '$25 free credit (api.together.xyz)',
    call: async (messages, model = 'meta-llama/Llama-3-70b-chat-hf', apiKey) => {
      const response = await fetch('https://api.together.xyz/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
        }),
      });
      if (!response.ok) throw new Error(`Together AI error: ${response.status}`);
      const data = await response.json();
      return data.choices[0].message.content;
    },
  },
  mistral: {
    name: 'Mistral',
    description: 'Paid (console.mistral.ai)',
    call: async (messages, model = 'mistral-large-latest', apiKey) => {
      const response = await fetch('https://api.mistral.ai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
        }),
      });
      if (!response.ok) throw new Error(`Mistral error: ${response.status}`);
      const data = await response.json();
      return data.choices[0].message.content;
    },
  },
  nvidia: {
    name: 'Nvidia NIM',
    description: 'Free credits (build.nvidia.com)',
    free: true,
    call: async (messages, model = 'nvidia/llama-3.1-nemotron-70b-instruct', apiKey) => {
      const response = await fetch('https://integrate.api.nvidia.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
        }),
      });
      if (!response.ok) throw new Error(`Nvidia NIM error: ${response.status}`);
      const data = await response.json();
      return data.choices[0].message.content;
    },
  },
  anthropic: {
    name: 'Anthropic',
    description: 'Paid Claude (console.anthropic.com)',
    call: async (messages, model = 'claude-3-5-sonnet-20241022', apiKey) => {
      const response = await fetch('https://api.anthropic.com/v1/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': apiKey,
          'anthropic-version': '2023-06-01',
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
        }),
      });
      if (!response.ok) throw new Error(`Anthropic error: ${response.status}`);
      const data = await response.json();
      return data.content[0].text;
    },
  },
  openai: {
    name: 'OpenAI',
    description: 'Paid GPT (platform.openai.com)',
    call: async (messages, model = 'gpt-4o', apiKey) => {
      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: 4096,
        }),
      });
      if (!response.ok) throw new Error(`OpenAI error: ${response.status}`);
      const data = await response.json();
      return data.choices[0].message.content;
    },
  },
};

export const PROVIDER_ORDER = [
  'puter',
  'ollama',
  'groq',
  'openrouter',
  'together',
  'mistral',
  'nvidia',
  'anthropic',
  'openai',
];

export function getProviderConfig(providerId) {
  return DEFAULT_PROVIDERS[providerId];
}

export async function callAI(messages, options = {}) {
  const { providerOrder = PROVIDER_ORDER, providerConfigs = {}, onProviderError = null } = options;
  
  for (const providerId of providerOrder) {
    const config = getProviderConfig(providerId);
    const savedConfig = providerConfigs[providerId];
    
    if (!savedConfig?.enabled) continue;
    
    try {
      let result;
      const model = savedConfig.model || config.defaultModel;
      const apiKey = savedConfig.apiKey;
      
      switch (providerId) {
        case 'puter':
          result = await config.call(messages, model);
          break;
        case 'ollama':
          result = await config.call(messages, model, savedConfig.endpoint);
          break;
        default:
          if (!apiKey) continue;
          result = await config.call(messages, model, apiKey);
      }
      
      return { success: true, content: result, provider: providerId };
    } catch (error) {
      console.warn(`[AI] ${providerId} failed:`, error.message);
      if (onProviderError) onProviderError(providerId, error);
      
      if (providerId === providerOrder[providerOrder.length - 1]) {
        return { success: false, error: error.message };
      }
    }
  }
  
  return { success: false, error: 'All AI providers failed' };
}

export async function testProvider(providerId, config) {
  const provider = getProviderConfig(providerId);
  if (!provider) return { success: false, error: 'Unknown provider' };
  
  const testMessages = [
    { role: 'user', content: 'Say "OK" in exactly one word.' }
  ];
  
  try {
    let result;
    const model = config.model || provider.defaultModel;
    
    switch (providerId) {
      case 'puter':
        result = await provider.call(testMessages, model);
        break;
      case 'ollama':
        result = await provider.call(testMessages, model, config.endpoint);
        break;
      default:
        if (!config.apiKey) return { success: false, error: 'API key required' };
        result = await provider.call(testMessages, model, config.apiKey);
    }
    
    return { success: true, response: result };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

export { DEFAULT_PROVIDERS };