export const themes = [
  {
    id: 'default',
    name: 'Classique',
    description: 'Thème par défaut',
    emoji: '🌟',
    gradient: 'linear-gradient(135deg, #5D69E3, #7D9CFF)',
    colors: {
      primary: '#5D69E3',
      secondary: '#7D9CFF',
      accent: '#FF6B6B',
      darkBg: '#121418',
      cardBg: '#1E2126',
      lightText: '#FFFFFF',
      dimText: '#B4B7C5'
    }
  },
  {
    id: 'teuf',
    name: 'Teuf',
    description: 'Sombre et underground',
    emoji: '🔥',
    gradient: 'linear-gradient(135deg, #000000, #333333)',
    colors: {
      primary: '#FF0080',
      secondary: '#00FF80',
      accent: '#FFFF00',
      darkBg: '#000000',
      cardBg: '#111111',
      lightText: '#FFFFFF',
      dimText: '#888888'
    }
  },
  {
    id: 'reggae',
    name: 'Reggae',
    description: 'Couleurs rasta',
    emoji: '🌿',
    gradient: 'linear-gradient(135deg, #FF0000, #FFFF00, #00FF00)',
    colors: {
      primary: '#00AA00',
      secondary: '#FFAA00',
      accent: '#FF0000',
      darkBg: '#0D1B0D',
      cardBg: '#1A2E1A',
      lightText: '#FFFFFF',
      dimText: '#CCCCCC'
    }
  },
  {
    id: 'techno',
    name: 'Techno',
    description: 'Néons et cyber',
    emoji: '⚡',
    gradient: 'linear-gradient(135deg, #00FFFF, #FF00FF)',
    colors: {
      primary: '#00FFFF',
      secondary: '#FF00FF',
      accent: '#FFFF00',
      darkBg: '#0A0A0A',
      cardBg: '#1A1A2E',
      lightText: '#FFFFFF',
      dimText: '#AAAAAA'
    }
  },
  {
    id: 'house',
    name: 'House',
    description: 'Chaleureux et groovy',
    emoji: '🎵',
    gradient: 'linear-gradient(135deg, #FF6B35, #F7931E)',
    colors: {
      primary: '#FF6B35',
      secondary: '#F7931E',
      accent: '#FFD23F',
      darkBg: '#1A1A1A',
      cardBg: '#2A2A2A',
      lightText: '#FFFFFF',
      dimText: '#CCCCCC'
    }
  },
  {
    id: 'psytrance',
    name: 'Psytrance',
    description: 'Psychédélique et coloré',
    emoji: '🌀',
    gradient: 'linear-gradient(135deg, #8A2BE2, #FF1493, #00CED1)',
    colors: {
      primary: '#8A2BE2',
      secondary: '#FF1493',
      accent: '#00CED1',
      darkBg: '#0F0F23',
      cardBg: '#1A1A3A',
      lightText: '#FFFFFF',
      dimText: '#CCCCCC'
    }
  },
  {
    id: 'trap',
    name: 'Trap',
    description: 'Urbain et moderne',
    emoji: '🎤',
    gradient: 'linear-gradient(135deg, #2C3E50, #34495E)',
    colors: {
      primary: '#E74C3C',
      secondary: '#F39C12',
      accent: '#9B59B6',
      darkBg: '#1C1C1C',
      cardBg: '#2C2C2C',
      lightText: '#FFFFFF',
      dimText: '#BBBBBB'
    }
  },
  {
    id: 'dubstep',
    name: 'Dubstep',
    description: 'Bass et énergie',
    emoji: '🎛️',
    gradient: 'linear-gradient(135deg, #1a1a1a, #4a4a4a, #00ff00)',
    colors: {
      primary: '#00FF00',
      secondary: '#FFFF00',
      accent: '#FF4500',
      darkBg: '#0A0A0A',
      cardBg: '#1A1A1A',
      lightText: '#FFFFFF',
      dimText: '#AAAAAA'
    }
  },
  {
    id: 'hardstyle',
    name: 'Hardstyle',
    description: 'Puissant et énergique',
    emoji: '💥',
    gradient: 'linear-gradient(135deg, #FF0000, #000000, #FFFFFF)',
    colors: {
      primary: '#FF0000',
      secondary: '#FFFFFF',
      accent: '#FFD700',
      darkBg: '#0A0A0A',
      cardBg: '#1A1A1A',
      lightText: '#FFFFFF',
      dimText: '#CCCCCC'
    }
  },
  {
    id: 'ambient',
    name: 'Ambient',
    description: 'Doux et atmosphérique',
    emoji: '🌙',
    gradient: 'linear-gradient(135deg, #2C3E50, #3498DB, #9B59B6)',
    colors: {
      primary: '#3498DB',
      secondary: '#9B59B6',
      accent: '#E67E22',
      darkBg: '#1A1A2E',
      cardBg: '#16213E',
      lightText: '#FFFFFF',
      dimText: '#BDC3C7'
    }
  }
];

export const applyTheme = (themeId) => {
  const theme = themes.find(t => t.id === themeId);
  if (!theme) return;
  
  const root = document.documentElement;
  Object.entries(theme.colors).forEach(([key, value]) => {
    const cssVar = key.replace(/([A-Z])/g, '-$1').toLowerCase();
    root.style.setProperty(`--${cssVar}`, value);
  });
};

export const getCurrentTheme = () => {
  return localStorage.getItem('festirisque-theme') || 'default';
};

export const saveTheme = (themeId) => {
  localStorage.setItem('festirisque-theme', themeId);
};

export const initializeTheme = () => {
  const savedTheme = getCurrentTheme();
  applyTheme(savedTheme);
  return savedTheme;
}; 