# 🎨 Knowledge Hub - Hero Page Design Prototype

> "A design so beautiful, users want to live inside it"
> — Inspired by Pinterest, Linear, Stripe, and Notion

---

## 🌟 OVERALL AESTHETIC

### Theme: "Cosmic Knowledge Garden"
A blend of **cosmic wonder** and **organized elegance**. The page should feel like stepping into a beautifully curated digital garden where knowledge blooms like stars in the night sky.

### Mood Words:
- **Ethereal** - Light, floating, dreamy
- **Sophisticated** - Premium, polished, refined  
- **Intelligent** - Smart, thoughtful, purposeful
- **Inviting** - Warm, welcoming, accessible

---

## 🎨 COLOR PALETTE

### Primary Colors
```
┌─────────────────────────────────────────────────────────────┐
│  MIDNIGHT BLUE (Primary BG)                                 │
│  #0F0F23                                                    │
│  "The infinite night sky where ideas become stars"          │
├─────────────────────────────────────────────────────────────┤
│  PURE WHITE (Primary Text)                                  │
│  #FFFFFF                                                    │
│  "Clarity in the chaos"                                     │
├─────────────────────────────────────────────────────────────┤
│  SOFT SILVER (Secondary Text)                               │
│  #A0A0B0                                                    │
│  "Whispers of wisdom"                                       │
└─────────────────────────────────────────────────────────────┘
```

### Accent Colors (The "Aurora" Gradient)
```
┌─────────────────────────────────────────────────────────────┐
│  AURORA PINK                                                │
│  #FF6B9D                                                    │
│  → Used for: Primary CTAs, highlights, energy               │
├─────────────────────────────────────────────────────────────┤
│  AURORA PURPLE                                              │
│  #C44CFF                                                    │
│  → Used for: Secondary accents, gradient middle             │
├─────────────────────────────────────────────────────────────┤
│  AURORA BLUE                                                │
│  #6B8CFF                                                    │
│  → Used for: Links, tertiary accents, gradient end          │
├─────────────────────────────────────────────────────────────┤
│  AURORA CYAN                                                │
│  #4CFFF3                                                    │
│  → Used for: Special highlights, success states             │
└─────────────────────────────────────────────────────────────┘
```

### Gradient Definitions
```
AURORA GRADIENT (Main CTA):
linear-gradient(135deg, #FF6B9D → #C44CFF → #6B8CFF)

COSMIC GRADIENT (Backgrounds):
radial-gradient(ellipse at 50% 0%, #1a1a3e 0%, #0F0F23 50%, #050510 100%)

GLASS GRADIENT (Cards):
linear-gradient(135deg, rgba(255,255,255,0.1) → rgba(255,255,255,0.05))
```

---

## ✨ TYPOGRAPHY

### Font Family
```css
--font-heading: 'Inter', system-ui, sans-serif;  /* Clean, modern */
--font-body: 'Inter', system-ui, sans-serif;      /* Readable, friendly */
--font-mono: 'JetBrains Mono', monospace;         /* Code, technical */
```

### Type Scale
```
HERO TITLE:        72px / 4.5rem  | weight: 800  | line-height: 1.1
HERO SUBTITLE:     24px / 1.5rem  | weight: 400  | line-height: 1.6
SECTION TITLE:     48px / 3rem    | weight: 700  | line-height: 1.2
CARD TITLE:        20px / 1.25rem | weight: 600  | line-height: 1.4
BODY TEXT:         16px / 1rem    | weight: 400  | line-height: 1.7
CAPTION:           14px / 0.875rem| weight: 500  | line-height: 1.5
```

---

## 🏗️ LAYOUT STRUCTURE

### Hero Section (100vh - Full viewport height)
```
┌────────────────────────────────────────────────────────────────┐
│                                                                │
│    ┌─────────────────────────────────────────────────────┐    │
│    │           ✨ FLOATING AURORA BLOBS                  │    │
│    │    (Animated gradient circles, blurred, moving)     │    │
│    └─────────────────────────────────────────────────────┘    │
│                                                                │
│         ┌─────────────────────────────────────┐               │
│         │                                     │               │
│         │    [Badge] Free & Open Source       │  ← Bounces in │
│         │                                     │               │
│         │    YOUR SECOND BRAIN,              │  ← Word by word│
│         │    BEAUTIFULLY ORGANIZED           │    stagger     │
│         │         ↓                          │               │
│         │    [Gradient shimmer on text]      │  ← Animated    │
│         │                                     │               │
│         │    A Notion-like workspace for     │  ← Fades in    │
│         │    capturing ideas, building       │    smoothly    │
│         │    knowledge graphs...             │               │
│         │                                     │               │
│         │    ┌──────────────┐ ┌────────────┐ │               │
│         │    │ 🚀 START NOW │ │ LEARN MORE │ │  ← Buttons    │
│         │    │   [PINK]     │ │  [GLASS]   │ │    have glow  │
│         │    └──────────────┘ └────────────┘ │               │
│         │                                     │               │
│         └─────────────────────────────────────┘               │
│                                                                │
│    ○ ─ ○ ─ ○    ← Trust badges (centered, subtle)            │
│    Privacy      Offline      Mobile                           │
│                                                                │
│    ↓ Scroll indicator (bouncing arrow)                        │
│                                                                │
└────────────────────────────────────────────────────────────────┘
```

### Floating Aurora Blobs (Background Animation)
```
        ┌──────────────────────────────────────────────┐
        │                                              │
        │     ╭──────╮                                 │
        │    │ PINK │   ← Blob 1: Top-left           │
        │    │ BLOB │     Size: 400px                │
        │     ╰──────╯     Blur: 80px                │
        │                   Animation: Float + pulse  │
        │                   Duration: 8s loop         │
        │          ╭────────╮                         │
        │         │ PURPLE │  ← Blob 2: Center-right │
        │         │  BLOB  │    Size: 500px          │
        │          ╰────────╯    Blur: 100px         │
        │                        Animation: Counter-float│
        │                        Duration: 10s loop   │
        │    ╭──────╮                                 │
        │   │ BLUE │   ← Blob 3: Bottom              │
        │   │ BLOB │     Size: 350px                 │
        │    ╰──────╯     Blur: 60px                 │
        │                   Animation: Rise + fade   │
        │                   Duration: 6s loop        │
        │                                              │
        └──────────────────────────────────────────────┘
        
        BLOB COLORS:
        - Pink:   rgba(255, 107, 157, 0.4)
        - Purple: rgba(196, 76, 255, 0.35)  
        - Blue:   rgba(107, 140, 255, 0.3)
```

---

## 🖱️ BUTTON DESIGNS

### Primary CTA Button ("Start Now")
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│    ┌─────────────────────────────────────────────────┐     │
│    │                                                 │     │
│    │   🚀  START NOW  ──→                            │     │
│    │                                                 │     │
│    └─────────────────────────────────────────────────┘     │
│                                                             │
│    DEFAULT STATE:                                           │
│    - Background: Aurora gradient (pink → purple → blue)    │
│    - Text: White, 18px, weight 600                          │
│    - Padding: 16px 32px                                     │
│    - Border-radius: 50px (pill shape)                       │
│    - Box-shadow: 0 4px 30px rgba(255, 107, 157, 0.4)       │
│    - Transform: scale(1)                                    │
│                                                             │
│    HOVER STATE:                                             │
│    - Transform: scale(1.05) + translateY(-2px)             │
│    - Box-shadow: 0 8px 40px rgba(255, 107, 157, 0.6)       │
│    - Glow pulse animation (subtle)                          │
│    - Arrow slides right: translateX(4px)                    │
│                                                             │
│    ACTIVE STATE:                                            │
│    - Transform: scale(0.98)                                 │
│    - Quick spring animation                                 │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Secondary Button ("Learn More")
```
┌─────────────────────────────────────────────────────────────┐
│                                                             │
│    ┌─────────────────────────────────────────────────┐     │
│    │                                                 │     │
│    │      LEARN MORE                                 │     │
│    │                                                 │     │
│    └─────────────────────────────────────────────────┘     │
│                                                             │
│    DEFAULT STATE:                                           │
│    - Background: transparent                                │
│    - Border: 1px solid rgba(255,255,255,0.3)               │
│    - Text: White, 18px, weight 500                          │
│    - Padding: 16px 32px                                     │
│    - Border-radius: 50px (pill shape)                       │
│    - Backdrop-blur: 10px                                    │
│                                                             │
│    HOVER STATE:                                             │
│    - Background: rgba(255,255,255,0.1)                      │
│    - Border: 1px solid rgba(255,255,255,0.5)               │
│    - Transform: translateY(-2px)                            │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 📜 FEATURE CARDS SECTION

### Layout: 3 Columns (Responsive)
```
┌──────────────────────────────────────────────────────────────────────┐
│                                                                      │
│                    ┌─────────────────────┐                           │
│                    │   WHY KNOWLEDGE     │  ← Section title          │
│                    │       HUB?          │    Fades in on scroll     │
│                    └─────────────────────┘                           │
│                                                                      │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐         │
│  │                │  │                │  │                │         │
│  │    📝          │  │    🔮          │  │    📊          │         │
│  │                │  │                │  │                │         │
│  │  RICH EDITOR   │  │  KNOWLEDGE     │  │  DATABASES     │         │
│  │                │  │    GRAPH       │  │                │         │
│  │  20+ blocks,   │  │                │  │  Tables, kanban│         │
│  │  slash cmds,   │  │  Visualize     │  │  lists, and    │         │
│  │  drag & drop   │  │  connections   │  │  galleries     │         │
│  │                │  │                │  │                │         │
│  └────────────────┘  └────────────────┘  └────────────────┘         │
│       ↑ Card 1            ↑ Card 2            ↑ Card 3              │
│    Slides from         Slides from         Slides from              │
│      left               center               right                   │
│    (delay: 0)         (delay: 0.1)        (delay: 0.2)              │
│                                                                      │
│  ┌────────────────┐  ┌────────────────┐  ┌────────────────┐         │
│  │    🎨          │  │    📁          │  │    📱          │         │
│  │  THEMES        │  │  HIERARCHY     │  │  MOBILE        │         │
│  │                │  │                │  │                │         │
│  │  Light, dark,  │  │  Nested pages  │  │  Touch-first   │         │
│  │  custom colors │  │  and folders   │  │  responsive    │         │
│  └────────────────┘  └────────────────┘  └────────────────┘         │
│                                                                      │
└──────────────────────────────────────────────────────────────────────┘
```

### Card Design Details
```
┌─────────────────────────────────────────────────────────────┐
│                    FEATURE CARD                              │
│                                                             │
│   ┌───────────────────────────────────────────────────┐    │
│   │                                                   │    │
│   │   ┌─────┐                                         │    │
│   │   │ 📝  │  ← Icon container                      │    │
│   │   └─────┘    - 48px circle                        │    │
│   │       ↑       - Aurora gradient background        │    │
│   │       │       - Icon: 24px, white                 │    │
│   │       │                                            │    │
│   │   RICH EDITOR                                     │    │
│   │   ↑ Title: 20px, white, weight 600               │    │
│   │                                                    │    │
│   │   20+ blocks, slash commands,                     │    │
│   │   drag & drop, wiki links                         │    │
│   │   ↑ Description: 14px, silver, line-height 1.6   │    │
│   │                                                    │    │
│   └───────────────────────────────────────────────────┘    │
│                                                             │
│   CARD STYLING:                                             │
│   - Background: rgba(255,255,255,0.03)                      │
│   - Border: 1px solid rgba(255,255,255,0.08)               │
│   - Border-radius: 24px                                     │
│   - Padding: 32px                                           │
│   - Backdrop-blur: 20px                                     │
│                                                             │
│   HOVER EFFECT:                                             │
│   - Border: 1px solid rgba(255,255,255,0.15)               │
│   - Background: rgba(255,255,255,0.06)                      │
│   - Transform: translateY(-8px)                             │
│   - Box-shadow: 0 20px 40px rgba(0,0,0,0.3)                │
│   - Glow: 0 0 60px rgba(196, 76, 255, 0.15)               │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🎬 ANIMATION SPECIFICATIONS

### Page Load Sequence
```
TIMELINE (starts at 0ms):

0ms     ─ Background fades in (opacity 0 → 1, 400ms)
        ─ Aurora blobs begin floating animation

200ms   ─ Badge "Free & Open Source" 
          - Slides from top: translateY(-20px) → 0
          - Fades in: opacity 0 → 1
          - Duration: 600ms, ease: easeOut

400ms   ─ Title word 1: "YOUR"
          - Slides from bottom, fades in
          - Duration: 500ms

500ms   ─ Title word 2: "SECOND"
          - Same animation, 100ms delay

600ms   ─ Title word 3: "BRAIN,"
          - Same animation, 100ms delay

750ms   ─ Gradient text "BEAUTIFULLY ORGANIZED"
          - Characters stagger in (50ms each)
          - Gradient shimmer begins looping

1000ms  ─ Subtitle paragraph
          - Fades in: opacity 0 → 1
          - Duration: 600ms

1200ms  ─ Primary button
          - Scales in: scale(0.8) → 1
          - Fades in
          - Duration: 400ms, ease: spring

1350ms  ─ Secondary button
          - Same animation, 150ms delay

1500ms  ─ Trust badges
          - Fade in together
          - Duration: 500ms

2000ms  ─ Scroll indicator appears
          - Bouncing arrow animation begins
```

### Scroll-Triggered Animations
```
FEATURE SECTION:

When section enters 80% of viewport:

SECTION TITLE:
  - Initial: translateY(40px), opacity 0
  - Animate to: translateY(0), opacity 1
  - Duration: 800ms, ease: easeOut

FEATURE CARDS (stagger):
  Card 1: delay 0ms
  Card 2: delay 100ms  
  Card 3: delay 200ms
  Card 4: delay 300ms
  Card 5: delay 400ms
  Card 6: delay 500ms
  
  Each card:
  - Initial: translateY(60px), opacity 0, scale(0.95)
  - Animate to: translateY(0), opacity 1, scale(1)
  - Duration: 600ms, ease: [0.25, 0.1, 0.25, 1]
```

### Micro-Interactions
```
┌─────────────────────────────────────────────────────────────┐
│                    MICRO-INTERACTIONS                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  1. AURORA TEXT SHIMMER (Gradient text)                     │
│     - Gradient position animates left → right               │
│     - Duration: 3s, loop: infinite                          │
│     - background-position: 0% → 200%                        │
│                                                             │
│  2. FLOATING BLOBS                                          │
│     - Blob 1: Floats up-down, pulse opacity                 │
│       translateY: 0 → -30px → 0                             │
│       opacity: 0.4 → 0.6 → 0.4                              │
│       Duration: 8s, ease: easeInOut                         │
│                                                             │
│     - Blob 2: Counter-float (opposite direction)            │
│       translateY: 0 → 20px → 0                              │
│       Duration: 10s                                          │
│                                                             │
│     - Blob 3: Diagonal float                                │
│       translate: (0,0) → (20px, -20px) → (0,0)              │
│       Duration: 6s                                           │
│                                                             │
│  3. BUTTON GLOW PULSE (on hover)                            │
│     - Box-shadow cycles through                             │
│       0 4px 30px rgba(255,107,157,0.4)                      │
│       0 4px 50px rgba(255,107,157,0.6)                      │
│       0 4px 30px rgba(255,107,157,0.4)                      │
│     - Duration: 2s, loop: infinite                          │
│                                                             │
│  4. SCROLL INDICATOR                                        │
│     - Arrow bounces: translateY 0 → 10px → 0                │
│     - Duration: 1.5s, ease: easeInOut, loop: infinite       │
│     - Fades out when user scrolls                           │
│                                                             │
│  5. CARD HOVER LIFT                                         │
│     - translateY: 0 → -8px                                  │
│     - Box-shadow grows                                      │
│     - Border lightens                                       │
│     - Duration: 300ms, ease: easeOut                        │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 🌊 PARALLAX EFFECTS

### Mouse-Tracking Parallax (Hero Section)
```
Aurora blobs follow mouse with different speeds:

MOUSE POSITION: (mouseX, mouseY) relative to center

BLOB 1 (Top-left):
  translateX = mouseX * 0.02
  translateY = mouseY * 0.02
  → Moves slowly, subtle effect

BLOB 2 (Center):  
  translateX = mouseX * 0.04
  translateY = mouseY * 0.04
  → Medium speed

BLOB 3 (Bottom):
  translateX = mouseX * 0.03
  translateY = mouseY * 0.03
  → Slightly faster

CONTENT LAYER:
  translateX = mouseX * -0.01
  translateY = mouseY * -0.01
  → Very subtle counter-movement
  → Creates depth illusion
```

---

## 📱 RESPONSIVE BEHAVIOR

### Breakpoints
```
Desktop:   ≥ 1024px  → Full layout, all effects
Tablet:    768-1023px → Adjusted spacing, simpler blobs
Mobile:    < 768px   → Stacked layout, reduced animations
```

### Mobile Adjustments
```
HERO SECTION:
  - Title: 36px (down from 72px)
  - Subtitle: 16px (down from 24px)
  - Buttons: Full width, stacked
  - Blobs: Smaller, fewer (2 instead of 3)
  - Parallax: Disabled (performance)

FEATURE CARDS:
  - Single column
  - Full width cards
  - Larger touch targets

ANIMATIONS:
  - Simplified entrance (no stagger per character)
  - Reduced motion by default
  - Faster durations (user preference)
```

---

## ♿ ACCESSIBILITY

### Motion Preferences
```css
@media (prefers-reduced-motion: reduce) {
  - All entrance animations: disabled
  - Blob floating: disabled  
  - Parallax: disabled
  - Hover transitions: kept (essential feedback)
  - Only opacity fades remain
}
```

### Color Contrast
```
- All text meets WCAG AA standards
- White on dark: 15.3:1 ratio (AAA)
- Silver on dark: 7.2:1 ratio (AA)
- Interactive elements: Clear focus rings
```

---

## 🎯 USER JOURNEY

```
1. LAND ON PAGE
   ↓
   Moment of wonder (aurora animation draws eye)
   ↓
2. READ HEADLINE (stagger animation guides reading)
   ↓
   Understand value proposition
   ↓
3. GLANCE AT BADGES (trust established)
   ↓
   Decision point
   ↓
   ┌─────────────┬─────────────┐
   │             │             │
   ▼             ▼             ▼
START NOW    SCROLL DOWN    LEARN MORE
(40%)        (50%)          (10%)
   │             │             │
   ▼             ▼             ▼
Launch App   See Features   See Features

```

---

## 📐 SPACING SYSTEM

```
Page Sections:
  - Hero padding: 120px top, 80px bottom
  - Features padding: 100px top/bottom
  - CTA padding: 120px top/bottom
  
Component Spacing:
  - Section gap: 120px
  - Card gap: 24px
  - Element gap (within card): 16px
  - Button gap: 16px
  
Text Spacing:
  - Title to subtitle: 24px
  - Subtitle to buttons: 40px
  - Buttons to badges: 48px
```

---

## 🖼️ FINAL VISUAL MOCKUP (ASCII)

```
╔══════════════════════════════════════════════════════════════════╗
║                                                                    ║
║  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  ║
║  ░░░░░░░░░░░░░░╭──────╮░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░  ║
║  ░░░░░░░░░░░░░░│ ░░░░ │░░░░░░░░░░░░░░░░░░░░░░░╭────────╮░░░░░░  ║
║  ░░░░░░░░░░░░░░│ ░░░░ │░░░░░░░░░░░░░░░░░░░░░░░│ ░░░░░░ │░░░░░░  ║
║  ░░░░░░░░░░░░░░╰──────╯░░░░░░░░░░░░░░░░░░░░░░░│ ░░░░░░ │░░░░░░  ║
║  ░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░╰────────╯░░░░░░  ║
║                                                                    ║
║              ┌──────────────────────────┐                          ║
║              │  ✨ Free & Open Source   │                          ║
║              └──────────────────────────┘                          ║
║                                                                    ║
║                  YOUR SECOND BRAIN,                               ║
║              BEAUTIFULLY ORGANIZED                                ║
║              ══════════════════════                               ║
║               (shimmer gradient)                                  ║
║                                                                    ║
║         A Notion-like workspace for capturing ideas,              ║
║         building knowledge graphs, and organizing thoughts.       ║
║                                                                    ║
║         ┌──────────────────┐  ┌──────────────────┐               ║
║         │  🚀 START NOW →  │  │   LEARN MORE    │               ║
║         └──────────────────┘  └──────────────────┘               ║
║                                                                    ║
║           🔒 Privacy    📴 Offline    📱 Mobile                   ║
║                                                                    ║
║                         ↓                                         ║
║                       (scroll)                                    ║
║                                                                    ║
╚══════════════════════════════════════════════════════════════════╝
```

---

## ✅ IMPLEMENTATION CHECKLIST

After this design is approved, implement in order:

1. [ ] Create animation constants and utilities
2. [ ] Build HeroSection with entrance animations
3. [ ] Implement floating aurora blobs
4. [ ] Add gradient text shimmer effect
5. [ ] Create animated buttons
6. [ ] Build feature cards with scroll animations
7. [ ] Add parallax effects
8. [ ] Implement responsive design
9. [ ] Add accessibility (reduced motion)
10. [ ] Performance optimization

---

*Design prototype complete. Ready for implementation.*
EOF
echo "Design prototype created successfully!"