---
name: Midways Delightful Sins
colors:
  surface: '#fcf9f4'
  surface-dim: '#dcdad5'
  surface-bright: '#fcf9f4'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f6f3ee'
  surface-container: '#f0ede9'
  surface-container-high: '#ebe8e3'
  surface-container-highest: '#e5e2dd'
  on-surface: '#1c1c19'
  on-surface-variant: '#464552'
  inverse-surface: '#31302d'
  inverse-on-surface: '#f3f0eb'
  outline: '#777683'
  outline-variant: '#c7c5d4'
  surface-tint: '#5353b4'
  primary: '#170f7a'
  on-primary: '#ffffff'
  primary-container: '#2f2d8f'
  on-primary-container: '#9c9cff'
  inverse-primary: '#c2c1ff'
  secondary: '#745c00'
  on-secondary: '#ffffff'
  secondary-container: '#fdcc15'
  on-secondary-container: '#6e5700'
  tertiary: '#550004'
  on-tertiary: '#ffffff'
  tertiary-container: '#7e000a'
  on-tertiary-container: '#ff8075'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#e2dfff'
  primary-fixed-dim: '#c2c1ff'
  on-primary-fixed: '#0b006b'
  on-primary-fixed-variant: '#3b399b'
  secondary-fixed: '#ffe089'
  secondary-fixed-dim: '#f0c100'
  on-secondary-fixed: '#241a00'
  on-secondary-fixed-variant: '#574500'
  tertiary-fixed: '#ffdad6'
  tertiary-fixed-dim: '#ffb4ac'
  on-tertiary-fixed: '#410002'
  on-tertiary-fixed-variant: '#93000d'
  background: '#fcf9f4'
  on-background: '#1c1c19'
  surface-variant: '#e5e2dd'
typography:
  display-lg:
    fontFamily: Playfair Display
    fontSize: 48px
    fontWeight: '700'
    lineHeight: 56px
    letterSpacing: -0.02em
  headline-lg:
    fontFamily: Playfair Display
    fontSize: 32px
    fontWeight: '700'
    lineHeight: 40px
  headline-md:
    fontFamily: Playfair Display
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  body-lg:
    fontFamily: Poppins
    fontSize: 18px
    fontWeight: '400'
    lineHeight: 28px
  body-md:
    fontFamily: Poppins
    fontSize: 16px
    fontWeight: '400'
    lineHeight: 24px
  ui-label:
    fontFamily: Inter
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
    letterSpacing: 0.01em
  ui-button:
    fontFamily: Inter
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
    letterSpacing: 0.02em
  headline-lg-mobile:
    fontFamily: Playfair Display
    fontSize: 28px
    fontWeight: '700'
    lineHeight: 36px
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  unit: 4px
  gutter: 16px
  margin-mobile: 20px
  margin-desktop: 80px
  container-max: 1280px
---

## Brand & Style

The design system is a sophisticated evolution of a beloved Hyderabad heritage brand. It bridges the gap between a nostalgic, trusted bakery and a modern, high-conversion e-commerce platform. The aesthetic is **Premium Corporate-Modern** with a **Tactile** warmth, focusing on high-end food photography that feels "within reach."

The target audience ranges from loyal multi-generational families to young, tech-savvy urban professionals. The emotional response should be one of "indulgent trust"—the feeling that every purchase is a well-deserved, high-quality treat. The UI prioritizes cleanliness, generous white space (Apple-level breathing room), and smooth, organic transitions that mimic the softness of fresh pastry.

## Colors

This color palette is designed to balance the authoritative Primary Navy with appetizing, warm accents. 

- **Primary Navy (#2F2D8F):** Used for global navigation, structural footers, and large editorial headings to establish brand permanence.
- **Warm Yellow (#F4C400):** Reserved for highlights, category indicators, and active states to guide the eye toward "tasty" discoveries.
- **Accent Red (#E53935):** The high-conversion "trigger" color. Used exclusively for "Add to Cart," "Buy Now," and promotional urgency.
- **Premium Gold (#D4AF37):** A signifier of quality, used for loyalty program badges, "Chef's Specials," and premium tier products.
- **Neutral/Backgrounds:** The interface sits on a base of Warm White (#FAF7F2), avoiding the sterile nature of pure white while maintaining high contrast. Warm Cream (#FFF4D6) is used for hero sections to create a "bakery-lit" storytelling environment.

## Typography

The typographic hierarchy uses three distinct families to manage intent:

1.  **Playfair Display (Serif):** Used for storytelling and product names. It evokes the craftsmanship and heritage of the late 2000s legacy.
2.  **Poppins (Sans-Serif):** Used for content descriptions and narrative text. It provides a modern, approachable feel that ensures readability on small screens.
3.  **Inter (UI-Specific):** Used for buttons, prices, and system-level labels. It is chosen for its exceptional legibility and functional, precise nature in transactional contexts.

Letter spacing is slightly tightened on headlines for a more "designed" editorial look, while UI labels are given extra breathing room for clarity.

## Layout & Spacing

The layout philosophy follows a **Fluid-Responsive** model with a hard 4px base unit. 

- **Mobile First:** The design assumes a thumb-friendly zone at the bottom of the screen. Margins are set to 20px to allow food imagery to feel immersive while keeping text legible.
- **Rhythm:** Generous vertical spacing (32px to 64px between sections) is used to prevent the interface from feeling "cluttered," reflecting the luxury of a premium boutique.
- **Grid:** A 12-column grid is used for desktop (with 24px gutters), collapsing to a single-column scroll on mobile. Product cards in listings should utilize a 2-column "masonry" or "balanced grid" on mobile to maximize density without sacrificing visual impact.

## Elevation & Depth

Hierarchy is established through **Ambient Shadows** and **Tonal Layering**:

- **Level 0 (Base):** The #FAF7F2 background.
- **Level 1 (Cards):** Pure white surfaces with a very soft, diffused shadow (15% opacity Primary Navy tint, 20px blur, 4px Y-offset). This makes product cards feel "lifted" off the warm background.
- **Level 2 (Floating/Overlays):** Sticky bottom CTA bars and navigation headers. These use a light backdrop blur (Glassmorphism) to maintain context of the content scrolling underneath while appearing physically superior in the stack.
- **Interactive States:** Buttons utilize a slight "press-in" effect (shadow reduction and 1% scale down) to provide tactile feedback during mobile interaction.

## Shapes

The design system utilizes **Rounded** shapes to mirror the soft, organic nature of baked goods. 

- **Standard Containers:** Cards and input fields use a `16px` (rounded-lg) radius.
- **Buttons & Large Hero Assets:** Use a `24px` (rounded-xl) radius to create a friendlier, more premium aesthetic. 
- **Icons:** Should be contained within circular or highly rounded-square containers. 
- **Strict Rule:** No sharp 90-degree corners are permitted in the consumer-facing interface; every edge must be softened to maintain the brand's "inviting" personality.

## Components

### Buttons
- **Primary (Conversion):** Accent Red (#E53935) background, white Inter-Bold text, 24px corner radius. Heavy focus on the "Add to Cart" state.
- **Secondary (Navigation):** Ghost style with Primary Navy borders or Primary Navy solid for header actions.

### Cards
- **Product Card:** White background, soft shadow, 16px radius. The image should occupy the top 60% of the card with no padding (flush to top/sides) to let the food be the hero. 
- **Category Chips:** Warm Yellow (#F4C400) or Warm Cream (#FFF4D6) pills with Poppins-Medium text for quick filtering.

### Input Fields
- Soft 16px radius, #FAF7F2 background, and 1px Primary Navy border on focus. Labels should use Inter-Medium in Text-Secondary.

### Mobile-Specific
- **Sticky Tray:** A persistent bottom bar for "Check Out" or "Total Price" that appears once an item is added, utilizing the Primary Navy background for high contrast against the content.
- **Thumb-Friendly Steppers:** Large +/- buttons for quantity selection, ensuring easy interaction without precision clicking.

### Specialty Components
- **Trust Badges:** Small "Since 200X" heritage stamps and "Premium Quality" seals using the Gold (#D4AF37) palette, placed subtly near product titles.
