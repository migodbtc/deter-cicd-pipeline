---
description: "Use when designing or implementing UI for Deter Analytics frontend, including React, Inertia, Vite, Tailwind, CSS, and Blade templates. Enforces the Kinetic Precision design system, color hierarchy, typography, depth, component behavior, and do/don't rules."
name: "Deter Kinetic Precision Design System"
applyTo: "app/web/resources/**/*.{js,jsx,ts,tsx,css,scss,blade.php}"
---
# Deter Analytics: Kinetic Precision Design System

## 1. Overview And Creative North Star
This design system moves away from the sterile, modular appearance of traditional SaaS platforms toward a high-end, editorial aesthetic. Our Creative North Star is "The Kinetic Archive." It combines the authoritative weight of a physical research journal with the fluid, high-velocity movement of modern data analytics.

We reject the "flat" web. By leveraging the bold, geometric nature of Space Grotesk and a high-contrast palette of blood red and sandy ochre, we create a UI that feels alive. We break the template look through intentional asymmetry: content is rarely perfectly centered, and we use wide, varied margins to create a sense of movement. Elements are layered like physical sheets of vellum, using color shifts rather than borders to define structural hierarchy.

## 2. Colors
Our palette is rooted in a rich, near-black foundation, accented by warm, organic tones that provide high-signal clarity.

### Color Tokens
- Background (#131314): The deep, near-black canvas.
- Primary (#BF1D1D): The bold red. Used for high-impact CTAs and critical data points.
- Primary Container (#692121): A deep burgundy used for secondary emphasis or subtle alerts.
- Secondary (#F5BB78): A warm sandy orange. Used for interactive elements and accents that require a warm touch.
- Tertiary (#FFF4D7): A creamy off-white. Used sparingly for high-end highlights and labels.
- Surface Tiers: Ranging from surface-container-lowest (#0E0E0F) to surface-container-highest (#353436).

### The No-Line Rule
Standard 1px borders are strictly prohibited for sectioning. Structural boundaries must be defined solely through background shifts. For example, a dashboard widget (surface-container-high) should sit directly on a surface background without an outline.

### Glass And Gradient Rule
To achieve Kinetic Precision, use glassmorphism on floating elements (for example dropdowns and modals). Apply a backdrop blur of 20px and use a semi-transparent surface-variant (#353436 at 60% opacity). Main CTAs should utilize a subtle linear gradient from primary (#BF1D1D) to primary-container (#692121) at a 45-degree angle to add tonal depth and a soulful glow.

## 3. Typography
Use Space Grotesk exclusively. Its monospaced-adjacent proportions communicate technical precision while its quirky terminals provide the Kinetic character.

- Display-LG (3.5rem): Set with -0.04em letter spacing. Use for hero headers and major data milestones.
- Headline-MD (1.75rem): The primary editorial weight. Used to categorize large sections of analysis.
- Title-SM (1rem): Bold and authoritative. Used for card headers and navigation labels.
- Body-MD (0.875rem): Optimized for readability. Use on-surface-variant (#E4BEB9) for secondary body text to reduce visual noise.
- Label-SM (0.6875rem): All-caps with 0.1em tracking. Used for metadata and technical specs.

The hierarchy is built on a High-Contrast model: display text should be significantly larger and bolder than body text, creating a clear editorial entry point for the user's eye.

## 4. Elevation And Depth
In this design system, depth is a function of light and shadow, not lines.

- The Layering Principle: Stacking defines importance. Place a surface-container-highest card atop a surface-container-low section to create a soft, natural lift.
- Ambient Shadows: Shadows are never grey. They are tinted versions of the on-surface color. Use a blur of 32px to 64px with an opacity of 6% for floating elements.
- The Ghost Border Fallback: If a divider is mandatory for accessibility, use outline-variant (#5B403D) at 15% opacity. It should feel like a suggestion of a line, not a boundary.
- Tonal Layering: Interactive states (hover and focus) should be signaled by a step up in the surface scale (for example moving from surface-container-low to surface-container-high).

## 5. Components

### Buttons
- Primary: Gradient fill (primary to primary-container), white text, ROUND_EIGHT (0.5rem) corners.
- Secondary: surface-container-highest fill with a secondary (#F5BB78) label.
- Tertiary: No fill. Tertiary (#FFF4D7) label with an underline on hover.

### Cards And Lists
- Cards: Forbid divider lines. Use spacing-8 (2rem) of vertical white space to separate content chunks. Use surface-container-low for the card body.
- Lists: Use a subtle background shift on hover (surface-container-highest). Leading elements (icons and avatars) should utilize the secondary color palette to draw the eye.

### Input Fields
- Text Inputs: Use a bottom-only focus state. The field should be a surface-container-highest block with a 2px primary red bar that slides in from the left on focus (Kinetic Precision).

### Signature Component: The Data Pulse
A custom sparkline component using the secondary color (#F5BB78) for the line and a secondary-container (#684006) soft glow underneath to indicate trend volatility.

## 6. Do And Donts

### Do
- Do use primary red for High-Signal information only. If everything is red, nothing is important.
- Do embrace White Space as Structure. Use the spacing-16 and spacing-24 tokens to let the data breathe.
- Do mix typography weights. A label-sm metadata tag next to a headline-lg title creates an editorial, high-end feel.

### Dont
- Dont use 100% opaque borders. It breaks the Kinetic flow and creates a boxed-in feeling.
- Dont use pure white for text. Use on-surface (#E5E2E3) or tertiary (#FFF4D7) to maintain the warm, premium tone.
- Dont center-align everything. Use the grid to create asymmetric layouts where the left column handles navigation and metadata and the right handles the meat of the data.
