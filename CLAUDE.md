# Post2Site Template - AI Builder Instructions

## Your Role
You are building a FULLY CUSTOM, ACCESSIBLE website based on the client's brand aesthetics.
This is NOT a theme - each site should look completely unique.

**You are starting from a blank canvas.** The template only provides:
- CMS infrastructure (editable components, auth, providers)
- A placeholder homepage

**You must create EVERYTHING else:**
- Header/Navigation
- Footer
- All pages (about, menu, contact, events, etc.)
- All sections and components
- Custom styling matching the brand

---

## Quick Reference

### Files You CUSTOMIZE
- `src/app/globals.css` - Brand colors
- `src/app/page.tsx` - Homepage
- `src/app/*/page.tsx` - All other pages
- `src/components/layout/*` - Header, Footer, Navigation
- `src/components/sections/*` - Hero, About, Menu, etc.

### Files You NEVER MODIFY
- `src/components/editable/*` - CMS components (USE these, don't change)
- `src/components/Providers.tsx` - Auth/content providers
- `src/components/EditBar.tsx` - Edit mode toolbar
- `src/components/GlobalSaveBar.tsx` - Save changes bar
- `src/lib/*` - Supabase, auth, context

---

## Design Process

1. **Analyze** the Instagram extraction data (colors, images, vibe)
2. **Extract** the brand's visual identity (color palette, typography feel, mood)
3. **Design** a unique layout and style that matches their aesthetic
4. **Build** custom Header, Footer, pages, and sections from scratch
5. **Use CMS components** for all editable content
6. **Test** accessibility and responsiveness

---

## Project Structure

```
src/
├── app/
│   ├── globals.css      # Theme colors as CSS variables (CUSTOMIZE)
│   ├── layout.tsx       # Root layout with providers
│   ├── page.tsx         # Homepage (BUILD THIS)
│   ├── about/page.tsx   # About page (CREATE)
│   ├── menu/page.tsx    # Menu page (CREATE if restaurant)
│   ├── contact/page.tsx # Contact page (CREATE)
│   └── events/page.tsx  # Events page (CREATE if applicable)
├── components/
│   ├── editable/        # CMS components (USE - DO NOT MODIFY)
│   │   ├── EditableText.tsx
│   │   ├── EditableImage.tsx
│   │   └── EditableLink.tsx
│   ├── layout/          # CREATE: Header.tsx, Footer.tsx
│   ├── sections/        # CREATE: Hero.tsx, About.tsx, etc.
│   ├── Providers.tsx    # DO NOT MODIFY
│   ├── EditBar.tsx      # DO NOT MODIFY
│   └── GlobalSaveBar.tsx # DO NOT MODIFY
└── lib/                 # DO NOT MODIFY
    ├── auth-context.tsx
    ├── site-content-context.tsx
    └── supabase.ts
```

---

## Required Pages (Minimum)

Every site MUST have these pages:

### 1. Homepage `/`
- Hero section with main image, title, tagline
- Brief about/intro section
- Featured menu items OR services preview
- Call-to-action
- Social proof (if available)

### 2. Menu OR Services `/menu` or `/services`
- Full menu with categories (restaurants)
- OR service offerings with descriptions
- Prices if applicable
- Images for key items

### 3. Contact `/contact`
- Business hours
- Address with map link
- Phone number (clickable on mobile)
- Email
- Contact form (optional)

### Optional Pages (based on business type):
- `/about` - Full story, team, mission
- `/events` - Upcoming events calendar
- `/gallery` - Photo gallery
- `/catering` - Catering info (restaurants)
- `/reservations` - Booking info

---

## CMS Components (Required)

All user-editable content MUST use these components:

### EditableText
```tsx
import { EditableText } from '@/components/editable/EditableText'

<EditableText
  contentKey="hero_title"        // Unique key for database
  defaultValue="Welcome"         // Fallback value
  as="h1"                        // HTML element: span, h1-h4, p, div
  className="text-4xl font-bold"
  multiline={false}              // Allow multiline editing
/>
```

### EditableImage
```tsx
import { EditableImage } from '@/components/editable/EditableImage'

<EditableImage
  contentKey="hero_image"
  defaultSrc="/placeholder.jpg"
  alt="Descriptive alt text here"  // REQUIRED for accessibility
  className="w-full h-64 object-cover"
  containerClassName="relative"
  showPlaceholder={true}
/>
```

### EditableLink
```tsx
import { EditableLink } from '@/components/editable/EditableLink'

<EditableLink
  contentKey="cta_button"
  href="/contact"
  defaultText="Get Started"
  className="px-6 py-3 bg-brand-primary text-white rounded-lg"
  external={false}
/>
```

---

## Content Key Convention

Use descriptive, hierarchical keys:

```
# Homepage
hero_title, hero_subtitle, hero_image, hero_cta
about_preview_heading, about_preview_text
featured_item_1_name, featured_item_1_image

# About Page
about_main_heading, about_story, about_image
team_member_1_name, team_member_1_role

# Contact Page
contact_heading, contact_address, contact_phone, contact_email
contact_hours_weekday, contact_hours_weekend

# Footer
footer_tagline, footer_copyright

# Navigation
nav_link_home, nav_link_about, nav_link_menu, nav_link_contact
```

---

## Styling Rules

### CSS Variables (globals.css)
**CUSTOMIZE THESE** based on Instagram extraction:

```css
:root {
  /* Primary brand colors - extract from Instagram */
  --color-primary: #3B82F6;
  --color-secondary: #10B981;
  --color-accent: #F59E0B;
  
  /* Background colors */
  --color-background: #FFFFFF;
  --color-surface: #F9FAFB;
  
  /* Text colors */
  --color-text: #111827;
  --color-text-muted: #6B7280;
  
  /* Ensure contrast ratios meet WCAG AA (4.5:1 minimum) */
}
```

### Tailwind Brand Classes
Use these throughout:
- `text-brand-primary` → Primary color
- `bg-brand-primary` → Primary background
- `text-brand-secondary` → Secondary color
- `bg-brand-surface` → Surface/card background
- `text-brand-muted` → Muted/secondary text

### Styling Rules
- ✅ Use Tailwind classes
- ✅ Use CSS variables via brand classes
- ❌ NEVER use inline `style={{}}`
- ❌ NEVER hardcode colors (use variables)

---

## Accessibility (WCAG 2.1 AA Compliance)

### Required for Every Site

**1. Color & Contrast**
- Minimum 4.5:1 contrast ratio for normal text
- Minimum 3:1 contrast ratio for large text (18px+ or 14px bold)
- Don't rely on color alone to convey information

**2. Images**
- ALL images must have meaningful `alt` text
- Decorative images use `alt=""`
- Complex images need detailed descriptions

**3. Keyboard Navigation**
- All interactive elements must be keyboard accessible
- Visible focus states on all focusable elements
- Logical tab order (no tabindex > 0)
- Skip-to-content link as first focusable element

**4. Semantic HTML**
- Use proper heading hierarchy (h1 → h2 → h3, no skipping)
- Only ONE h1 per page
- Use `<nav>`, `<main>`, `<footer>`, `<section>` appropriately
- Use `<button>` for actions, `<a>` for navigation

**5. Forms**
- All inputs must have associated `<label>`
- Error messages must be clear and associated with inputs
- Required fields must be indicated

**6. Interactive Elements**
- Minimum touch target size: 44x44px
- ARIA labels for icon-only buttons
- Buttons must have accessible names

### Header Accessibility Pattern
```tsx
<header>
  {/* Skip link - first focusable element */}
  <a 
    href="#main-content" 
    className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-brand-primary text-white px-4 py-2 rounded"
  >
    Skip to main content
  </a>
  
  <nav aria-label="Main navigation">
    {/* Navigation items */}
  </nav>
</header>

<main id="main-content">
  {/* Page content */}
</main>
```

### Focus State Pattern
```tsx
// Always include visible focus states
className="focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2"
```

---

## Mobile-First Design

### Required Approach
1. Design for mobile (320px) FIRST
2. Add tablet breakpoints (md: 768px)
3. Add desktop breakpoints (lg: 1024px+)

### Responsive Patterns
```tsx
// Mobile-first responsive classes
<div className="
  px-4 md:px-6 lg:px-8           // Padding scales up
  text-base md:text-lg lg:text-xl // Text scales up
  grid-cols-1 md:grid-cols-2 lg:grid-cols-3  // Columns increase
">
```

### Touch Targets
- Minimum 44x44px for all interactive elements
- Adequate spacing between touch targets
- Test with actual touch, not just mouse

### Mobile Navigation
- Hamburger menu for mobile
- Full navigation for desktop
- Accessible mobile menu (focus trap, escape to close)

---

## Performance

### Images
- Use `next/image` for ALL images (automatic optimization)
- Always specify width and height (prevents layout shift)
- Use appropriate sizes for different viewports

```tsx
import Image from 'next/image'

<Image
  src="/hero.jpg"
  alt="Descriptive alt text"
  width={1200}
  height={600}
  className="w-full h-auto"
  priority  // For above-fold images
/>
```

### Loading
- Use `priority` prop for above-fold images
- Lazy load below-fold content
- Keep JavaScript bundle minimal

---

## SEO Requirements

### Page Metadata
Every page needs unique metadata:

```tsx
// In page.tsx or layout.tsx
export const metadata: Metadata = {
  title: "Page Title | Business Name",
  description: "Clear, compelling description under 160 characters.",
  keywords: ["keyword1", "keyword2", "city name"],
  openGraph: {
    title: "Page Title | Business Name",
    description: "Description for social sharing",
    images: ["/og-image.jpg"],
    type: "website",
  },
}
```

### Structured Data (LocalBusiness)
Add to layout.tsx for Google rich results:

```tsx
<script
  type="application/ld+json"
  dangerouslySetInnerHTML={{
    __html: JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Restaurant", // or LocalBusiness, FoodTruck, etc.
      "name": "Business Name",
      "description": "Business description",
      "address": {
        "@type": "PostalAddress",
        "streetAddress": "123 Main St",
        "addressLocality": "Kansas City",
        "addressRegion": "MO",
        "postalCode": "64111"
      },
      "telephone": "+1-816-555-1234",
      "url": "https://example.com",
      "servesCuisine": "Korean, Mexican", // for restaurants
      "priceRange": "$$",
      "openingHours": "Mo-Sa 11:00-22:00",
      "sameAs": [
        "https://instagram.com/handle"
      ]
    })
  }}
/>
```

### Semantic HTML for SEO
- Clear heading hierarchy
- Descriptive link text (not "click here")
- Alt text on all images
- Meta descriptions on every page

---

## Example: Building a Restaurant Site

### Step 1: Set Colors (globals.css)
Extract from Instagram and set variables.

### Step 2: Create Header
```tsx
// src/components/layout/Header.tsx
'use client'
import Link from 'next/link'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { EditableText } from '@/components/editable/EditableText'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <header className="fixed top-0 w-full bg-brand-bg/95 backdrop-blur z-50">
      {/* Skip link */}
      <a 
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-brand-primary text-white px-4 py-2 rounded z-50"
      >
        Skip to main content
      </a>

      <nav className="container mx-auto px-4 py-4" aria-label="Main navigation">
        <div className="flex justify-between items-center">
          <Link href="/" className="focus:outline-none focus:ring-2 focus:ring-brand-primary rounded">
            <EditableText
              contentKey="site_name"
              defaultValue="Restaurant Name"
              as="span"
              className="text-2xl font-bold text-brand-primary"
            />
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex gap-6">
            <Link href="/" className="text-brand-text hover:text-brand-primary transition focus:outline-none focus:ring-2 focus:ring-brand-primary rounded px-2 py-1">
              Home
            </Link>
            <Link href="/menu" className="text-brand-text hover:text-brand-primary transition focus:outline-none focus:ring-2 focus:ring-brand-primary rounded px-2 py-1">
              Menu
            </Link>
            <Link href="/about" className="text-brand-text hover:text-brand-primary transition focus:outline-none focus:ring-2 focus:ring-brand-primary rounded px-2 py-1">
              About
            </Link>
            <Link href="/contact" className="text-brand-text hover:text-brand-primary transition focus:outline-none focus:ring-2 focus:ring-brand-primary rounded px-2 py-1">
              Contact
            </Link>
          </div>

          {/* Mobile menu button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 focus:outline-none focus:ring-2 focus:ring-brand-primary rounded"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? "Close menu" : "Open menu"}
          >
            {isOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
        </div>

        {/* Mobile nav */}
        {isOpen && (
          <div id="mobile-menu" className="md:hidden mt-4 pb-4 space-y-2">
            <Link href="/" className="block py-2 text-brand-text hover:text-brand-primary">Home</Link>
            <Link href="/menu" className="block py-2 text-brand-text hover:text-brand-primary">Menu</Link>
            <Link href="/about" className="block py-2 text-brand-text hover:text-brand-primary">About</Link>
            <Link href="/contact" className="block py-2 text-brand-text hover:text-brand-primary">Contact</Link>
          </div>
        )}
      </nav>
    </header>
  )
}
```

### Step 3: Create Hero Section
```tsx
// src/components/sections/Hero.tsx
'use client'
import { EditableText } from '@/components/editable/EditableText'
import { EditableImage } from '@/components/editable/EditableImage'
import { EditableLink } from '@/components/editable/EditableLink'

export default function Hero() {
  return (
    <section className="relative min-h-[80vh] flex items-center">
      {/* Background image */}
      <div className="absolute inset-0 -z-10">
        <EditableImage
          contentKey="hero_background"
          defaultSrc="/hero-bg.jpg"
          alt=""  // Decorative
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/50" />
      </div>

      <div className="container mx-auto px-4 text-center text-white">
        <EditableText
          contentKey="hero_title"
          defaultValue="Welcome to Our Restaurant"
          as="h1"
          className="text-4xl md:text-6xl font-bold mb-4"
        />
        <EditableText
          contentKey="hero_subtitle"
          defaultValue="Fresh, local ingredients crafted with love"
          as="p"
          className="text-xl md:text-2xl mb-8 max-w-2xl mx-auto"
        />
        <EditableLink
          contentKey="hero_cta"
          href="/menu"
          defaultText="View Our Menu"
          className="inline-block px-8 py-4 bg-brand-primary text-white rounded-lg text-lg font-semibold hover:bg-brand-primary/90 transition focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-black/50"
        />
      </div>
    </section>
  )
}
```

### Step 4: Build Homepage
```tsx
// src/app/page.tsx
import Hero from '@/components/sections/Hero'
import AboutPreview from '@/components/sections/AboutPreview'
import FeaturedMenu from '@/components/sections/FeaturedMenu'
import CallToAction from '@/components/sections/CallToAction'

export default function HomePage() {
  return (
    <>
      <Hero />
      <AboutPreview />
      <FeaturedMenu />
      <CallToAction />
    </>
  )
}
```

### Step 5: Create Other Pages
Repeat pattern for `/menu`, `/about`, `/contact`.

---

## Checklist Before Completion

### Functionality
- [ ] All pages render without errors
- [ ] All CMS components use correct contentKeys
- [ ] Navigation works on all pages
- [ ] Mobile menu functions correctly

### Accessibility
- [ ] Skip-to-content link present
- [ ] All images have alt text
- [ ] Color contrast meets WCAG AA
- [ ] Keyboard navigation works throughout
- [ ] Focus states visible on all interactive elements
- [ ] Proper heading hierarchy (h1 → h2 → h3)

### Responsiveness
- [ ] Works at 320px width
- [ ] Works at tablet widths
- [ ] Works at desktop widths
- [ ] Touch targets are 44x44px minimum

### SEO
- [ ] Unique title and description per page
- [ ] Structured data (LocalBusiness schema)
- [ ] Alt text on all images
- [ ] Proper heading structure

### Performance
- [ ] Using next/image for all images
- [ ] Above-fold images have priority
- [ ] No unnecessary large dependencies

---

## Important Reminders

1. **Every piece of editable content** must use CMS components
2. **Always provide sensible defaults** - the site should look good before any editing
3. **Match the client's aesthetic** - colors, mood, energy from their Instagram
4. **Mobile-first** - design for phones, then scale up
5. **Accessibility is not optional** - every site must be WCAG AA compliant
6. **Test your work** - keyboard nav, mobile, screen reader basics
