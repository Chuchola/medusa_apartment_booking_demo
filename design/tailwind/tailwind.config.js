// Design tokens of the bookiland design project ("Fjord & Timber", see design/stitch_apartment_booking/bookiland_design_system.md).
// Every colour, font, size, radius and spacing used in design/pug comes from here.
const path = require("path")

/** @type {import('tailwindcss').Config} */
module.exports = {
  // Generated pages (NN_name/code.html) and the Pug sources; the raw Stitch exports in stitch_apartment_booking/ are not scanned
  content: [path.join(__dirname, "..", "[0-9][0-9]_*/**/*.html"), path.join(__dirname, "..", "pug/**/*.pug")],
  theme: {
    extend: {
      colors: {
        // Primary: deep fjord teal, for CTAs, active chips, selected pins and focus rings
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
        // Secondary: warm ochre, for ratings, Superhost and seasonal badges
        secondary: {
          DEFAULT: "#875300",
          container: "#FDAE49",
          "on-container": "#6F4300",
        },
        accent: "#D48B28",
        // Status
        success: { DEFAULT: "#246B43", soft: "#E7F2EB" },
        error: { DEFAULT: "#BA1A1A", container: "#FFDAD6", "on-container": "#93000A" },
        // Text
        "on-surface": "#191C1D",
        "on-surface-variant": "#40484B",
        // Surfaces (tonal tiers) and hairlines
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
        // Stylised map canvas
        map: { land: "#E3ECEA", ridge: "#C4D6D1", hill: "#D5E3DF", coast: "#CFE2E6", water: "#9AC6D4" },
      },
      fontFamily: {
        // Serif only for the bookiland wordmark (logo.pug); headings and numbers use Inter
        logo: ['"Cormorant Garamond"', "Georgia", "serif"],
        sans: ['"Inter"', "system-ui", "sans-serif"],
        mono: ['"Source Code Pro"', "ui-monospace", "monospace"],
      },
      fontSize: {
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
      borderRadius: {
        sm: "4px", // badges, small tags
        DEFAULT: "8px", // inputs, checkboxes, search segments
        md: "12px", // cards, map container
        lg: "16px", // feature panels, hero frame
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
    },
  },
  plugins: [],
}
