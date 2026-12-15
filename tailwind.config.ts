// tailwind.config.ts
import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "var(--background)",
        foreground: "var(--foreground)",
        
        // 🔥 أضفت لك هنا ألوان خاصة بالوضع الليلي (Dark Theme Palette)
        dark: {
          bg: '#121212',       // الخلفية الرئيسية (رمادي غامق جداً)
          card: '#1E1E1E',     // خلفية البطاقات (افتح شوية)
          border: '#333333',   // لون الحدود (Borders)
          hover: '#2C2C2C',    // لون عند تمرير الماوس
          text: '#E0E0E0',     // لون النص
        },

        // ألوان الأخضر (بقيت كما هي)
        green: {
          50: '#f0f7eb',
          100: '#dcefd4',
          200: '#b8dfa9',
          300: '#8bc97a',
          400: '#64b34e',
          500: '#4A7C2A',
          600: '#3a6421',
          700: '#2D5016',
          800: '#234011',
          900: '#1c340d',
        },
        // ألوان البيج (بقيت كما هي)
        beige: {
          50: '#fdfcf8',
          100: '#faf7f0',
          200: '#f5f1e6',
          300: '#e8e0d0',
          400: '#d4c9b0',
          500: '#bfb090',
          600: '#a89978',
          700: '#8a7d62',
          800: '#6f6450',
          900: '#1A1A1A', 
        }
      },
      fontFamily: {
        arabic: ['var(--font-noto-arabic)'],
        french: ['var(--font-inter)'],
      },
    },
  },
  plugins: [],
};
export default config;