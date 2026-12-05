/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kingdom: {
          turf: '#4C8B32',
          turfDark: '#2E581E',
          turfLight: '#73B84D',
          wood: '#4E331B',
          woodDark: '#311E0E',
          woodBorder: '#7D5128',
          parchment: '#FBF3DF',
          parchmentMid: '#EFE0BC',
          parchmentDark: '#D9C08C',
          stone: '#6D7682',
          gold: '#F5C542',
          goldDark: '#C98F1B',
          water: '#2997FF',
          waterDeep: '#125EAB',
          crimson: '#D92D20',
          elixir: '#8B5CF6',
          ink: '#2A1D12',
          inkMuted: '#634A32',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', '-apple-system', 'BlinkMacSystemFont', 'Segoe UI', 'sans-serif'],
        display: ['Fredoka', 'Inter', 'sans-serif'],
        mono: ['JetBrains Mono', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'Monaco', 'Consolas', 'monospace'],
      },
      boxShadow: {
        game: '0 4px 0 rgba(49, 30, 14, 0.45), 0 10px 24px rgba(15, 25, 10, 0.25)',
        'game-sm': '0 2px 0 rgba(49, 30, 14, 0.4)',
      },
    },
  },
  plugins: [],
};
