/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#2D5A4C', // Deep Forest Green
          light: '#427A68',
          dark: '#1E3D32',
        },
        accent: {
          DEFAULT: '#E8A94E', // Warm Amber
          light: '#F4C57D',
          dark: '#C98A36',
        },
        secondary: {
          DEFAULT: '#6B8F7A', // Sage Green
          light: '#8EB09D',
        },
        background: '#F7F9F8', // Off-white with a hint of green
        surface: '#ffffff',    // Card backgrounds
        text: {
          DEFAULT: '#1A2E28',  // Very dark green/gray for text
          muted: '#5C726A',    // Muted text
        },
        border: '#E4EBE7',     // Soft border color
      },
      borderRadius: {
        'lg': '16px',
        'md': '12px', // Slightly rounder
        'xl': '24px',
      },
      boxShadow: {
        'sm': '0 2px 8px rgba(45, 90, 76, 0.04)',  // Green-tinted shadows
        'md': '0 8px 24px rgba(45, 90, 76, 0.08)',
      },
    },
  },
  plugins: [],
}