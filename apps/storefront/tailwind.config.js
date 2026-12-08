const path = require("path")

module.exports = {
  darkMode: "class",
  presets: [require("@medusajs/ui-preset")],
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx}",
    "./src/pages/**/*.{js,ts,jsx,tsx}",
    "./src/components/**/*.{js,ts,jsx,tsx}",
    "./src/modules/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      transitionProperty: {
        width: "width margin",
        height: "height",
        bg: "background-color",
        display: "display opacity",
        visibility: "visibility",
        padding: "padding-top padding-right padding-bottom padding-left",
      },
      // bookiland "Fjord & Timber" tokens, ported 1:1 from design/tailwind/tailwind.config.js
      colors: {
        primary: {
          DEFAULT: "#004352",
          hover: "#165B6D",
          container: "#165B6D",
          "on-container": "#95D1E6",
          subtle: "#E6F1F4",
          50: "#E6F1F4",
          100: "#CCE3EA",
          500: "#165B6D",
          600: "#004352",
        },
        "on-primary": "#FFFFFF",
        secondary: {
          DEFAULT: "#875300",
          container: "#FDAE49",
          "on-container": "#6F4300",
        },
        accent: "#D48B28",
        success: { DEFAULT: "#246B43", soft: "#E7F2EB" },
        error: { DEFAULT: "#BA1A1A", container: "#FFDAD6", "on-container": "#93000A" },
        "on-surface": "#191C1D",
        "on-surface-variant": "#40484B",
        surface: {
          DEFAULT: "#F8F9FB",
          lowest: "#FFFFFF",
          low: "#F2F4F5",
          container: "#ECEEEF",
          high: "#E7E8EA",
          highest: "#E1E3E4",
          variant: "#DBE4E8",
          inverse: "#2E3132",
        },
        "on-inverse": "#EFF1F2",
        outline: { DEFAULT: "#70787C", variant: "#BFC8CC" },
        map: { land: "#E3ECEA", ridge: "#C4D6D1", hill: "#D5E3DF", coast: "#CFE2E6", water: "#9AC6D4" },
        grey: {
          0: "#FFFFFF",
          5: "#F9FAFB",
          10: "#F3F4F6",
          20: "#E5E7EB",
          30: "#D1D5DB",
          40: "#9CA3AF",
          50: "#6B7280",
          60: "#4B5563",
          70: "#374151",
          80: "#1F2937",
          90: "#111827",
        },
      },
      borderRadius: {
        none: "0px",
        soft: "2px",
        base: "4px",
        rounded: "8px",
        large: "16px",
        circle: "9999px",
        // bookiland radii
        sm: "4px",
        DEFAULT: "8px",
        md: "12px",
        lg: "16px",
        xl: "24px",
      },
      spacing: {
        "gutter-xs": "4px",
        "gutter-sm": "8px",
        "gutter-md": "12px",
        "gutter-lg": "16px",
        "gutter-xl": "24px",
        section: "32px",
        "section-lg": "56px",
        "page-margin": "24px",
      },
      transitionDuration: { "state-change": "100ms", "card-hover": "150ms", "surface-enter": "220ms" },
      transitionTimingFunction: {
        "state-change": "ease-out",
        "card-hover": "cubic-bezier(0.2, 0, 0, 1)",
        "surface-enter": "cubic-bezier(0.2, 0, 0, 1)",
      },
      maxWidth: {
        "8xl": "100rem",
      },
      screens: {
        "2xsmall": "320px",
        xsmall: "512px",
        small: "1024px",
        medium: "1280px",
        large: "1440px",
        xlarge: "1680px",
        "2xlarge": "1920px",
      },
      fontSize: {
        "3xl": "2rem",
        "display-lg": ["40px", { lineHeight: "46px", letterSpacing: "-0.5px", fontWeight: "600" }],
        "display-lg-mobile": ["30px", { lineHeight: "36px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-lg": ["32px", { lineHeight: "38px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-lg-mobile": ["26px", { lineHeight: "32px", letterSpacing: "-0.25px", fontWeight: "600" }],
        "headline-md": ["24px", { lineHeight: "30px", letterSpacing: "0px", fontWeight: "600" }],
        "title-lg": ["18px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "600" }],
        "title-md": ["16px", { lineHeight: "22px", letterSpacing: "0px", fontWeight: "600" }],
        "title-sm": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "600" }],
        "body-lg": ["16px", { lineHeight: "24px", letterSpacing: "0px", fontWeight: "400" }],
        "body-md": ["14px", { lineHeight: "20px", letterSpacing: "0px", fontWeight: "400" }],
        "body-sm": ["12px", { lineHeight: "16px", letterSpacing: "0.1px", fontWeight: "400" }],
        "label-lg": ["14px", { lineHeight: "20px", letterSpacing: "0.1px", fontWeight: "500" }],
        "label-md": ["12px", { lineHeight: "16px", letterSpacing: "0.2px", fontWeight: "500" }],
        "label-sm": ["11px", { lineHeight: "14px", letterSpacing: "0.3px", fontWeight: "500" }],
        "mono-sm": ["12px", { lineHeight: "16px", letterSpacing: "0px", fontWeight: "400" }],
      },
      fontFamily: {
        // Serif only for the bookiland wordmark (logo component)
        logo: ["var(--font-logo)", '"Cormorant Garamond"', "Georgia", "serif"],
        mono: ["var(--font-mono)", '"Source Code Pro"', "ui-monospace", "monospace"],
        sans: [
          "var(--font-inter)",
          "Inter",
          "-apple-system",
          "BlinkMacSystemFont",
          "Segoe UI",
          "Roboto",
          "Helvetica Neue",
          "Ubuntu",
          "sans-serif",
        ],
      },
      keyframes: {
        ring: {
          "0%": { transform: "rotate(0deg)" },
          "100%": { transform: "rotate(360deg)" },
        },
        "fade-in-right": {
          "0%": {
            opacity: "0",
            transform: "translateX(10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateX(0)",
          },
        },
        "fade-in-top": {
          "0%": {
            opacity: "0",
            transform: "translateY(-10px)",
          },
          "100%": {
            opacity: "1",
            transform: "translateY(0)",
          },
        },
        "fade-out-top": {
          "0%": {
            height: "100%",
          },
          "99%": {
            height: "0",
          },
          "100%": {
            visibility: "hidden",
          },
        },
        "accordion-slide-up": {
          "0%": {
            height: "var(--radix-accordion-content-height)",
            opacity: "1",
          },
          "100%": {
            height: "0",
            opacity: "0",
          },
        },
        "accordion-slide-down": {
          "0%": {
            "min-height": "0",
            "max-height": "0",
            opacity: "0",
          },
          "100%": {
            "min-height": "var(--radix-accordion-content-height)",
            "max-height": "none",
            opacity: "1",
          },
        },
        enter: {
          "0%": { transform: "scale(0.9)", opacity: 0 },
          "100%": { transform: "scale(1)", opacity: 1 },
        },
        leave: {
          "0%": { transform: "scale(1)", opacity: 1 },
          "100%": { transform: "scale(0.9)", opacity: 0 },
        },
        "slide-in": {
          "0%": { transform: "translateY(-100%)" },
          "100%": { transform: "translateY(0)" },
        },
      },
      animation: {
        ring: "ring 2.2s cubic-bezier(0.5, 0, 0.5, 1) infinite",
        "fade-in-right":
          "fade-in-right 0.3s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-in-top": "fade-in-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "fade-out-top":
          "fade-out-top 0.2s cubic-bezier(0.5, 0, 0.5, 1) forwards",
        "accordion-open":
          "accordion-slide-down 300ms cubic-bezier(0.87, 0, 0.13, 1) forwards",
        "accordion-close":
          "accordion-slide-up 300ms cubic-bezier(0.87, 0, 0.13, 1) forwards",
        enter: "enter 200ms ease-out",
        "slide-in": "slide-in 1.2s cubic-bezier(.41,.73,.51,1.02)",
        leave: "leave 150ms ease-in forwards",
      },
    },
  },
  plugins: [require("tailwindcss-radix")()],
}
