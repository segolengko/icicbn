---
name: Gridiron Elite
colors:
  surface: '#061423'
  surface-dim: '#061423'
  surface-bright: '#2d3a4a'
  surface-container-lowest: '#020f1e'
  surface-container-low: '#0f1c2c'
  surface-container: '#132030'
  surface-container-high: '#1e2b3b'
  surface-container-highest: '#283646'
  on-surface: '#d6e4f9'
  on-surface-variant: '#bacbb9'
  inverse-surface: '#d6e4f9'
  inverse-on-surface: '#243141'
  outline: '#859585'
  outline-variant: '#3b4a3d'
  surface-tint: '#00e475'
  primary: '#75ff9e'
  on-primary: '#003918'
  primary-container: '#00e676'
  on-primary-container: '#00612e'
  inverse-primary: '#006d35'
  secondary: '#a2c9ff'
  on-secondary: '#00315b'
  secondary-container: '#0065b1'
  on-secondary-container: '#cfe2ff'
  tertiary: '#ffdcd9'
  on-tertiary: '#680008'
  tertiary-container: '#ffb6af'
  on-tertiary-container: '#ab0015'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#62ff96'
  primary-fixed-dim: '#00e475'
  on-primary-fixed: '#00210b'
  on-primary-fixed-variant: '#005226'
  secondary-fixed: '#d3e4ff'
  secondary-fixed-dim: '#a2c9ff'
  on-secondary-fixed: '#001c38'
  on-secondary-fixed-variant: '#004881'
  tertiary-fixed: '#ffdad6'
  tertiary-fixed-dim: '#ffb3ac'
  on-tertiary-fixed: '#410003'
  on-tertiary-fixed-variant: '#930010'
  background: '#061423'
  on-background: '#d6e4f9'
  surface-variant: '#283646'
typography:
  h1:
    fontFamily: lexend
    fontSize: 48px
    fontWeight: '700'
    lineHeight: '1.1'
    letterSpacing: -0.02em
  h2:
    fontFamily: lexend
    fontSize: 32px
    fontWeight: '700'
    lineHeight: '1.2'
  h3:
    fontFamily: lexend
    fontSize: 24px
    fontWeight: '700'
    lineHeight: '1.2'
  stats-lg:
    fontFamily: spaceGrotesk
    fontSize: 36px
    fontWeight: '700'
    lineHeight: '1'
    letterSpacing: -0.01em
  stats-md:
    fontFamily: spaceGrotesk
    fontSize: 20px
    fontWeight: '700'
    lineHeight: '1'
  body:
    fontFamily: inter
    fontSize: 16px
    fontWeight: '400'
    lineHeight: '1.6'
  label:
    fontFamily: inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: '1'
    letterSpacing: 0.05em
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  base: 4px
  xs: 0.5rem
  sm: 1rem
  md: 1.5rem
  lg: 2rem
  xl: 3rem
  gutter: 1rem
  margin: 1.5rem
---

## Brand & Style

The brand identity of this design system is rooted in the high-stakes atmosphere of professional football. It is designed to evoke the intensity of a live match—merging the raw energy of the stadium with the sophisticated precision of advanced sports analytics. The target audience is the "super-fan" who demands real-time data delivered with authoritative style.

The visual direction follows a **High-Contrast / Bold** aesthetic with **Tactile** accents. It prioritizes information density and clarity, using aggressive typography and vibrant indicators to guide the eye toward live events and critical stats. The interface should feel like a premium digital cockpit for sports consumption, emphasizing speed, accuracy, and tribal loyalty.

## Colors

This design system utilizes a deep-sea palette to create a focused, low-fatigue environment for long-form consumption and data monitoring. The primary background uses a deep navy to provide maximum contrast for the electric accents.

- **Primary Accent (Electric Green):** Reserved exclusively for "Live" states, active CTAs, and successful outcomes. It acts as the heartbeat of the UI.
- **Alert Accent (Red):** Used for urgent notifications, score changes for followed teams, and pulsing animations during critical match moments.
- **Brand Accents (Blue & Black):** Inspired by Internazionale’s iconic identity, these colors provide a professional, athletic grounding to headers and navigation elements.
- **Text:** Headings must be pure white (#FFFFFF) for immediate hierarchy. Secondary text uses a muted grey to recede, allowing data points and labels to stand out.

## Typography

Typography in this design system is built for performance. We employ a three-tier font strategy to separate editorial content from raw data.

1.  **Lexend (Headings):** Chosen for its athletic clarity and bold presence. It should be used for all major section titles and headlines to drive home the energetic brand voice.
2.  **Space Grotesk (Stats/Scores):** This geometric sans-serif provides a technical, data-forward edge. Its monospaced-leaning proportions ensure that numbers and scorelines remain perfectly aligned and legible even in high-density tables.
3.  **Inter (Body/Labels):** A utilitarian workhorse that ensures readability for community comments, news articles, and fine-print labels.

All labels and metadata should use uppercase styling with increased letter spacing to enhance the "broadcast" aesthetic.

## Layout & Spacing

The design system utilizes a **12-column fluid grid** for desktop and a single-column layout for mobile. A strict 4px/8px baseline grid is enforced to maintain the "data-forward" precision.

- **Grid:** On desktop, the main content area typically spans 8 columns, with a 4-column sidebar dedicated to live scores, trending topics, and community polls.
- **Information Density:** Spacing between data rows (like league tables or player stats) is kept tight (8px) to maximize the amount of information visible on one screen.
- **Rhythm:** Larger margins (24px to 48px) are used to separate major sections, creating distinct "content blocks" that prevent the UI from feeling cluttered despite the heavy data load.

## Elevation & Depth

Hierarchy is established through **Tonal Layering** and **Low-Contrast Outlines** rather than traditional heavy shadows. Because the background is a deep navy, we use lightness to imply elevation.

- **Base Layer:** The deep navy (#0D1B2A) background serves as the "pitch."
- **Card Layer:** Secondary background (#1A2A3A) is used for cards and containers, appearing as if they are floating slightly above the base.
- **Surface Borders:** To define elements without using shadows, we use 1px borders in a slightly lighter navy or #0066B2 at 20% opacity.
- **Active State:** Elements that are "live" or interactive may feature a subtle outer glow using the primary electric green accent to simulate an emissive LED effect.

## Shapes

The shape language is aggressive and precise. We utilize a **Soft (0.25rem)** roundedness for standard components to maintain a modern, streamlined look without losing the "hard" edge associated with sports competition.

- **Small Components:** Tags, small buttons, and inputs use the base 4px radius.
- **Large Components:** Hero cards and main containers use a 12px (rounded-xl) radius to soften the overall layout and make the community feel more premium and accessible.
- **Team Accents:** Every card representing a specific team or club should include a 4px vertical accent bar on its left edge using that team's primary color.

## Components

The component library centers on high-activity, high-information elements:

- **Data Cards:** Containers for scores and stats. They feature a black header (#000000), a secondary navy body, and 1px internal dividers.
- **Pulsing Indicators:** Live match indicators use a subtle 2-second pulse animation. The center is solid #00E676 with two concentric expanding rings of decreasing opacity.
- **Tactile Buttons:** High-action CTAs (like "Bet Now" or "Join Chat") feature a subtle top-to-bottom gradient of the primary accent and a 2px "depressed" effect on active click/tap states.
- **Live Stats Ticker:** A horizontal scrolling component at the top of the viewport using the black brand accent and white condensed typography for real-time scores.
- **Input Fields:** Dark surfaces with a 1px border that shifts to #00E676 on focus. The cursor should match the primary accent color.
- **Team-Specific Chips:** Small tags that use a team’s primary color as the background and a high-contrast text color (calculated for accessibility) to denote club-specific news or threads.