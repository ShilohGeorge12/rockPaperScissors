/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      // ── Colors (Stitch "RPS" editorial system) ────────
      colors: {
        accent: '#F59E0B',
        'on-accent': '#0A0A0A',
        'accent-hover': '#D97706',
        'light-background': '#FFFFFF',
        'light-on-background': '#0A0A0A',
        'light-surface': '#F3F4F6',
        'light-on-surface': '#0A0A0A',
        'light-surface-hover': '#E5E7EB',
        'light-border': '#E5E7EB',
        'light-muted': '#52525B',
        'dark-background': '#0B0B0C',
        'dark-on-background': '#FAFAFA',
        'dark-surface': '#17181B',
        'dark-on-surface': '#FAFAFA',
        'dark-surface-hover': '#27282C',
        'dark-border': '#27282C',
        'dark-muted': '#A1A1AA',
        // Semantic outcome colors (kept neutral-friendly for badges/results).
        win: '#16A34A',
        lose: '#DC2626',
        tie: '#52525B',
      },

      // ── Typography ────────────────────────────────────
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        headline: ['"Space Grotesk"', 'sans-serif'],
        body: ['"Inter"', 'system-ui', 'sans-serif'],
        label: ['"Inter"', 'system-ui', 'sans-serif'],
      },

      fontSize: {
        'display-xl': ['72px', { lineHeight: '1.02', letterSpacing: '-2.5px', fontWeight: '700' }],
        'display-xl-mobile': ['32px', { lineHeight: '1.1', letterSpacing: '-1px', fontWeight: '700' }],
        'display-lg': ['48px', { lineHeight: '1.1', letterSpacing: '-1.5px', fontWeight: '700' }],
        'display-lg-mobile': ['32px', { lineHeight: '1.15', letterSpacing: '-0.75px', fontWeight: '700' }],
        'headline-lg': ['32px', { lineHeight: '1.2', letterSpacing: '-0.75px', fontWeight: '700' }],
        'headline-md': ['24px', { lineHeight: '1.25', letterSpacing: '-0.5px', fontWeight: '600' }],
        'headline-sm': ['18px', { lineHeight: '1.3', letterSpacing: '-0.25px', fontWeight: '600' }],
        'body-lg': ['18px', { lineHeight: '1.6', letterSpacing: '0px', fontWeight: '400' }],
        'body-md': ['16px', { lineHeight: '1.5', letterSpacing: '0px', fontWeight: '400' }],
        'body-sm': ['14px', { lineHeight: '1.5', letterSpacing: '0px', fontWeight: '400' }],
        'label-lg': ['15px', { lineHeight: '1.2', letterSpacing: '-0.1px', fontWeight: '600' }],
        'label-md': ['14px', { lineHeight: '1.2', letterSpacing: '0px', fontWeight: '500' }],
        'label-sm': ['12px', { lineHeight: '1.2', letterSpacing: '0.2px', fontWeight: '500' }],
      },

      // ── Spacing ───────────────────────────────────────
      spacing: {
        'gutter-xs': '4px',
        'gutter-sm': '8px',
        'gutter-md': '16px',
        'gutter-lg': '24px',
        'gutter-xl': '32px',
        section: '64px',
        'page-margin': '48px',
        'page-margin-mobile': '20px',
        'safe-bottom': 'env(safe-area-inset-bottom)',
      },

      // ── Radius ────────────────────────────────────────
      borderRadius: {
        sm: '8px',
        DEFAULT: '12px',
        md: '12px',
        lg: '20px',
        xl: '20px',
        full: '9999px',
      },

      // ── Elevation (soft, reserved for CTA / hero) ─────
      boxShadow: {
        'soft': '0 1px 2px rgba(10,10,10,0.04), 0 8px 24px -12px rgba(10,10,10,0.12)',
        'cta': '0 2px 8px rgba(245,158,11,0.25), 0 12px 28px -12px rgba(245,158,11,0.35)',
      },

      // ── Motion ────────────────────────────────────────
      transitionDuration: {
        'state-change': '120ms',
        'surface-enter': '220ms',
      },
      transitionTimingFunction: {
        'state-change': 'ease-out',
        'surface-enter': 'cubic-bezier(0.2, 0, 0, 1)',
      },
      transitionDelay: {
        'state-change': '0ms',
        'surface-enter': '0ms',
      },
      animation: {
        'fade-in': 'fade-in 0.22s cubic-bezier(0.2,0,0,1)',
        'scale-in': 'scale-in 0.22s cubic-bezier(0.2,0,0,1)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        'scale-in': {
          '0%': { opacity: '0', transform: 'scale(0.96)' },
          '100%': { opacity: '1', transform: 'scale(1)' },
        },
      },

      // ── Screens ───────────────────────────────────────
      screens: {
        xsm: '300px',
        se: '375px',
        xs: '390px',
        sm: '640px',
        md: '768px',
        lg: '1024px',
        xl: '1280px',
        '2xl': '1536px',
      },
    },
  },
  plugins: [],
};
