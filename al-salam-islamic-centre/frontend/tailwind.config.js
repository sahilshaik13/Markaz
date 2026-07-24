/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ["./src/**/*.{js,jsx,ts,tsx}", "./public/index.html"],
  theme: {
    extend: {
      screens: {
        desktop: "768px",
        laptop: "768px",
        wide: "1536px",
      },
      fontFamily: {
        display: ['"Julius Sans One"', '"Cormorant Garamond"', "serif"],
        body: ["Quicksand", "system-ui", "sans-serif"],
        arabic: ["Cairo", "Quicksand", "sans-serif"],
        serif: ['"Cormorant Garamond"', "serif"],
      },
      borderRadius: {
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        input: "0.7em",
        card: "1rem",
        book: "1.25rem",
        pill: "4.9375em",
      },
      colors: {
        // Aligned with markazalsalam.com
        brand: {
          green: "#DAECB8",
          "green-deep": "#7CAF1A",
          "sage-tint": "#EEF5DD",
          pink: "#FAD8DF",
          "pink-action": "#D45A78",
          "pink-soft": "#FAD8DF",
          blue: "#AEDBE1",
          "blue-soft": "#EEFDFF",
          dark: "#0E0F11",
          muted: "#5C5F54",
          soft: "#76786D",
          gray: "#C7C9D1",
          "gray-2": "#E9EBF2",
          brown: "#C8AC91",
          peach: "#F6D6C8",
          surface: "#F7FBFC",
          "surface-soft": "#FDF6F8",
          "form-border": "#C7C9D1",
          overlay: "#471D1D",
          wine: "#471D1D",
        },
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
      },
      keyframes: {
        "accordion-down": { from: { height: "0" }, to: { height: "var(--radix-accordion-content-height)" } },
        "accordion-up": { from: { height: "var(--radix-accordion-content-height)" }, to: { height: "0" } },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(20px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "slide-in-right": {
          "0%": { opacity: "0", transform: "translateX(40px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "slide-in-left": {
          "0%": { opacity: "0", transform: "translateX(-40px)" },
          "100%": { opacity: "1", transform: "translateX(0)" },
        },
        "pulse-soft": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0.7" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "fade-up": "fade-up 0.7s ease forwards",
        "fade-in": "fade-in 0.7s ease forwards",
        "slide-in-right": "slide-in-right 0.7s ease forwards",
        "slide-in-left": "slide-in-left 0.7s ease forwards",
        "pulse-soft": "pulse-soft 2.4s ease-in-out infinite",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
