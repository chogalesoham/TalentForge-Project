/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
    "./hooks/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: '#3B9DFF', // Electric Blue
        primaryDark: '#2B7DD9',
        secondary: '#6B5EFF', // Soft Indigo/Violet
        secondaryDark: '#5B4EDF',
        background: '#FFFFFF',
        surface: '#F6F7F9',
        surfaceLight: '#FAFBFC',
        textPrimary: '#1A1D26',
        textSecondary: '#6B7280',
        textMuted: '#9CA3AF',
        border: '#E5E7EB',
        borderLight: '#F0F1F3',
        success: '#10B981',
        successLight: '#D1FAE5',
        warning: '#F59E0B',
        warningLight: '#FEF3C7',
        error: '#EF4444',
        errorLight: '#FEE2E2',
        gradient: {
          start: '#6B5EFF',
          middle: '#3B9DFF',
          end: '#2B7DD9',
        }
      },
      fontFamily: {
        sans: ['Inter', 'Poppins', 'Manrope', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        'card': '20px',
        'button': '16px',
        'input': '14px',
        'large': '24px',
      },
      boxShadow: {
        'soft': '0 2px 8px rgba(0, 0, 0, 0.04), 0 4px 16px rgba(0, 0, 0, 0.06)',
        'card': '0 4px 12px rgba(0, 0, 0, 0.05), 0 2px 4px rgba(0, 0, 0, 0.03)',
        'card-hover': '0 8px 24px rgba(0, 0, 0, 0.08), 0 4px 8px rgba(0, 0, 0, 0.04)',
        'button': '0 4px 12px rgba(59, 157, 255, 0.25)',
        'glow': '0 0 20px rgba(59, 157, 255, 0.3)',
      },
    },
  },
  plugins: [],
}
