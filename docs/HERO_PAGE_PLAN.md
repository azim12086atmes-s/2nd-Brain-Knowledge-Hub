# Hero Page Design Plan

## Research Summary: Modern Landing Page Techniques

### 1. Animation Libraries Available
| Library | Status | Best For |
|---------|--------|----------|
| **Framer Motion** | ✅ Already installed | Scroll animations, entrance effects, gestures |
| **Tailwind Animate** | ✅ Already installed | CSS keyframe animations |
| **CSS Transforms** | ✅ Built-in | GPU-accelerated transforms |

### 2. Key Techniques to Implement

#### A. Hero Section
- [ ] **Staggered text reveal** - Title chars/words animate in sequence
- [ ] **Gradient text animation** - Shimmer/moving gradient effect
- [ ] **Floating background shapes** - CSS or Framer Motion floating animation
- [ ] **Parallax mouse tracking** - Elements follow mouse with different speeds
- [ ] **Blur blobs** - Animated gradient blobs with blur

#### B. Scroll Animations
- [ ] **useScroll + useTransform** - Animate on scroll position
- [ ] **Fade in on scroll** - Elements fade in as they enter viewport
- [ ] **Scale on scroll** - Subtle scale changes
- [ ] **Stagger children** - Feature cards animate in sequence

#### C. Micro-interactions
- [ ] **Magnetic button** - Button follows cursor slightly
- [ ] **Hover glow** - Glow effect on hover
- [ ] **Ripple effect** - Click feedback
- [ ] **Spring physics** - Natural bouncy animations

#### D. Performance & Accessibility
- [ ] **prefers-reduced-motion** - Disable animations for users who prefer
- [ ] **GPU acceleration** - Use transform and opacity only
- [ ] **Lazy load** - Only animate when in viewport

### 3. Component Architecture

```
/src/app/install/page.tsx
├── HeroSection (animated entrance, parallax)
│   ├── AnimatedTitle (stagger reveal)
│   ├── GradientText (shimmer effect)
│   ├── FloatingShapes (CSS animation)
│   └── CTAButtons (hover effects)
├── FeaturesSection (scroll-triggered)
│   └── FeatureCard[] (stagger in)
├── HowItWorks (scroll-triggered)
│   └── StepCard[] (animate in sequence)
├── StatsSection (counter animation)
├── CTASection (final call to action)
└── Footer
```

### 4. Implementation Details

#### AnimatedTitle Component
```typescript
// Character-by-character stagger animation
// Words split and animated with delay
// Uses: framer-motion staggerChildren
```

#### FloatingShapes Component
```typescript
// Multiple gradient circles
// CSS keyframe floating animation
// Different speeds and positions
// Parallax on mouse move (optional)
```

#### ScrollReveal Component
```typescript
// Wrapper for scroll-triggered animations
// Uses: useScroll, useTransform from framer-motion
// Fade + slide + scale combination
```

#### MagneticButton Component
```typescript
// Button that slightly follows cursor
// Spring physics for natural feel
// Glow effect on hover
```

### 5. Color Palette
- Primary: Slate-900 (dark background)
- Accent: Blue-500 → Purple-500 → Pink-500 (gradient)
- Text: White / Gray-300 / Gray-600
- Cards: White with subtle shadows

### 6. Animation Timings
| Animation | Duration | Easing |
|-----------|----------|--------|
| Title reveal | 0.8s | easeOut |
| Stagger delay | 0.05s | - |
| Hover effects | 0.2s | easeInOut |
| Scroll fade | 0.5s | easeOut |
| Floating | 3-6s | easeInOut (loop) |

### 7. Files to Create/Modify
1. `/src/app/install/page.tsx` - Main page (redesign)
2. `/src/components/landing/HeroSection.tsx` - Animated hero
3. `/src/components/landing/FeaturesSection.tsx` - Scroll features
4. `/src/components/landing/ScrollReveal.tsx` - Reusable wrapper
5. `/src/components/landing/MagneticButton.tsx` - Interactive button

### 8. Implementation Order
1. Create reusable animation components
2. Build HeroSection with entrance animations
3. Add scroll-triggered feature sections
4. Implement micro-interactions
5. Test performance and accessibility
6. Polish and finalize

---

*Plan created following MASTER_REFERENCE.md workflow*
