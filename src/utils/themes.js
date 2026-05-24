export const themes = {
  'Cyber HUD': {
    '--bg': '#07070f',
    '--c': '#00d4ff',
    '--p': '#7c6eff',
    '--g': '#00ff9d',
    '--r': '#ff4466',
    '--a': '#ffb700',
    '--t': '#eeeef8',
    '--t2': '#7777aa',
    '--t3': '#333355',
    '--b': '#1a1a2e',
  },
  'Matrix': {
    '--bg': '#000a00',
    '--c': '#00ff41',
    '--p': '#00aa22',
    '--g': '#aaff00',
    '--r': '#ff4444',
    '--a': '#aaff00',
    '--t': '#ccffcc',
    '--t2': '#336633',
    '--t3': '#114411',
    '--b': '#003300',
  },
  'Amber Terminal': {
    '--bg': '#0a0600',
    '--c': '#ffb700',
    '--p': '#ff8800',
    '--g': '#ffcc00',
    '--r': '#ff4444',
    '--a': '#ffb700',
    '--t': '#fff3cc',
    '--t2': '#886633',
    '--t3': '#443311',
    '--b': '#2a1800',
  },
  'Ghost Light': {
    '--bg': '#f4f4f8',
    '--c': '#1a1a2e',
    '--p': '#5a4fd4',
    '--g': '#006644',
    '--r': '#cc2222',
    '--a': '#cc7700',
    '--t': '#111122',
    '--t2': '#555566',
    '--t3': '#aaaaaa',
    '--b': '#ccccdd',
  },
  'Blood Red': {
    '--bg': '#0a0000',
    '--c': '#ff2244',
    '--p': '#ff6644',
    '--g': '#ff4422',
    '--r': '#ff2244',
    '--a': '#ffaa00',
    '--t': '#ffdddd',
    '--t2': '#883333',
    '--t3': '#441111',
    '--b': '#2a0000',
  },
};

export const agentColors = {
  JARVIS: '#00d4ff',
  FRIDAY: '#7c6eff',
  VERONICA: '#00ff9d',
};

export function applyTheme(themeName) {
  const theme = themes[themeName];
  if (!theme) return;
  
  const root = document.documentElement;
  Object.entries(theme).forEach(([key, value]) => {
    root.style.setProperty(key, value);
  });
  localStorage.setItem('stiletto-theme', themeName);
}

export function loadSavedTheme() {
  const saved = localStorage.getItem('stiletto-theme');
  if (saved && themes[saved]) {
    applyTheme(saved);
    return saved;
  }
  applyTheme('Cyber HUD');
  return 'Cyber HUD';
}