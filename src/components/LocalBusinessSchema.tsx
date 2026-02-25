/**
 * LocalBusinessSchema - JSON-LD structured data for local businesses
 *
 * This component generates SEO-friendly structured data that helps
 * Google understand the business and display rich results.
 *
 * Usage in layout.tsx:
 * <LocalBusinessSchema
 *   name="Dragon Wagon KC"
 *   type="Restaurant"
 *   description="KC's best Korean fusion tacos"
 *   address={{ street: "123 Main St", city: "Kansas City", state: "MO", zip: "64111" }}
 *   phone="(816) 555-1234"
 *   url="https://dragonwagonkc.com"
 *   image="https://dragonwagonkc.com/logo.jpg"
 *   priceRange="$$"
 *   cuisineType="Korean, Mexican, Fusion"
 * />
 */

interface LocalBusinessSchemaProps {
  name: string
  type?: 'Restaurant' | 'FoodTruck' | 'Bakery' | 'CafeOrCoffeeShop' | 'BarOrPub' | 'LocalBusiness'
  description: string
  address?: {
    street?: string
    city: string
    state: string
    zip?: string
    country?: string
  }
  phone?: string
  email?: string
  url: string
  image?: string
  logo?: string
  priceRange?: '$' | '$$' | '$$$' | '$$$$'
  cuisineType?: string
  openingHours?: string[] // e.g., ["Mo-Fr 11:00-22:00", "Sa-Su 12:00-23:00"]
  socialLinks?: {
    instagram?: string
    facebook?: string
    twitter?: string
    tiktok?: string
  }
  rating?: {
    value: number
    count: number
  }
  geo?: {
    latitude: number
    longitude: number
  }
}

export function LocalBusinessSchema({
  name,
  type = 'LocalBusiness',
  description,
  address,
  phone,
  email,
  url,
  image,
  logo,
  priceRange,
  cuisineType,
  openingHours,
  socialLinks,
  rating,
  geo,
}: LocalBusinessSchemaProps) {
  const schemaType = type === 'FoodTruck' ? 'FoodEstablishment' : type

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": schemaType,
    "name": name,
    "description": description,
    "url": url,
  }

  if (image) {
    jsonLd.image = image
  }

  if (logo) {
    jsonLd.logo = logo
  }

  if (address) {
    jsonLd.address = {
      "@type": "PostalAddress",
      "streetAddress": address.street,
      "addressLocality": address.city,
      "addressRegion": address.state,
      "postalCode": address.zip,
      "addressCountry": address.country || "US"
    }
  }

  if (phone) {
    jsonLd.telephone = phone
  }

  if (email) {
    jsonLd.email = email
  }

  if (priceRange) {
    jsonLd.priceRange = priceRange
  }

  if (cuisineType && (type === 'Restaurant' || type === 'FoodTruck')) {
    jsonLd.servesCuisine = cuisineType.split(',').map(c => c.trim())
  }

  if (openingHours) {
    jsonLd.openingHours = openingHours
  }

  if (socialLinks) {
    const sameAs = []
    if (socialLinks.instagram) sameAs.push(`https://instagram.com/${socialLinks.instagram.replace('@', '')}`)
    if (socialLinks.facebook) sameAs.push(socialLinks.facebook)
    if (socialLinks.twitter) sameAs.push(`https://twitter.com/${socialLinks.twitter.replace('@', '')}`)
    if (socialLinks.tiktok) sameAs.push(`https://tiktok.com/@${socialLinks.tiktok.replace('@', '')}`)
    if (sameAs.length > 0) {
      jsonLd.sameAs = sameAs
    }
  }

  if (rating && rating.count > 0) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      "ratingValue": rating.value.toString(),
      "reviewCount": rating.count.toString(),
      "bestRating": "5",
      "worstRating": "1"
    }
  }

  if (geo) {
    jsonLd.geo = {
      "@type": "GeoCoordinates",
      "latitude": geo.latitude,
      "longitude": geo.longitude
    }
  }

  // Add potential action for reservations (restaurants)
  if (type === 'Restaurant') {
    jsonLd.potentialAction = {
      "@type": "ReserveAction",
      "target": {
        "@type": "EntryPoint",
        "urlTemplate": url,
        "actionPlatform": [
          "http://schema.org/DesktopWebPlatform",
          "http://schema.org/MobileWebPlatform"
        ]
      }
    }
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}

/**
 * MenuSchema - JSON-LD for restaurant menus
 */
interface MenuItem {
  name: string
  description?: string
  price: string
  image?: string
}

interface MenuSection {
  name: string
  items: MenuItem[]
}

interface MenuSchemaProps {
  restaurantName: string
  sections: MenuSection[]
}

export function MenuSchema({ restaurantName, sections }: MenuSchemaProps) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Menu",
    "name": `${restaurantName} Menu`,
    "hasMenuSection": sections.map(section => ({
      "@type": "MenuSection",
      "name": section.name,
      "hasMenuItem": section.items.map(item => ({
        "@type": "MenuItem",
        "name": item.name,
        "description": item.description,
        "offers": {
          "@type": "Offer",
          "price": item.price.replace(/[^0-9.]/g, ''),
          "priceCurrency": "USD"
        },
        ...(item.image && { image: item.image })
      }))
    }))
  }

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
    />
  )
}
