'use client'

import Link from 'next/link'
import { EditableText } from '@/components/editable/EditableText'
// EditableLink removed — contact info now uses direct links

export default function Footer() {
  const currentYear = new Date().getFullYear()

  return (
    <footer className="bg-[#2C1810] text-[#E8D5B7]">
      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid md:grid-cols-4 gap-12 mb-12">
          {/* Brand */}
          <div className="md:col-span-1">
            <Link href="/" className="inline-block mb-4 focus:outline-none focus:ring-2 focus:ring-[#D4A574] rounded">
              <span className="font-heading text-2xl font-bold text-[#FAF6F1]">ORIGIN</span>
              <span className="block text-xs tracking-[0.3em] text-[#D4A574] uppercase">Cội Nguồn Coffeehouse</span>
            </Link>
            <EditableText
              contentKey="footer_tagline"
              defaultValue="Returning to the roots of Vietnamese coffee, one cup at a time."
              as="p"
              className="text-[#E8D5B7]/80 text-sm leading-relaxed"
            />
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-heading text-lg font-bold text-[#FAF6F1] mb-4">Explore</h4>
            <nav className="space-y-2" aria-label="Footer navigation - Explore">
              <Link href="/" className="block text-[#E8D5B7]/80 hover:text-[#D4A574] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A574] rounded py-1">
                Home
              </Link>
              <Link href="/about" className="block text-[#E8D5B7]/80 hover:text-[#D4A574] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A574] rounded py-1">
                Our Story
              </Link>
              <Link href="/menu" className="block text-[#E8D5B7]/80 hover:text-[#D4A574] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A574] rounded py-1">
                Menu
              </Link>
              <Link href="/contact" className="block text-[#E8D5B7]/80 hover:text-[#D4A574] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A574] rounded py-1">
                Visit Us
              </Link>
            </nav>
          </div>

          {/* Hours */}
          <div>
            <h4 className="font-heading text-lg font-bold text-[#FAF6F1] mb-4">Hours</h4>
            <div className="space-y-2 text-[#E8D5B7]/80 text-sm">
              <p>Monday – Thursday</p>
              <p className="text-[#D4A574]">7:00 AM – 4:00 PM</p>
              <p className="mt-3">Friday – Sunday</p>
              <p className="text-[#D4A574]">7:00 AM – 6:00 PM</p>
            </div>
          </div>

          {/* Contact & Social */}
          <div>
            <h4 className="font-heading text-lg font-bold text-[#FAF6F1] mb-4">Connect</h4>
            <div className="space-y-3 text-sm mb-6">
              <EditableText
                contentKey="footer_address"
                defaultValue="7711 N Oak Trafficway, Suite A, Kansas City, MO 64118"
                as="p"
                className="text-[#E8D5B7]/80"
              />
              <p>
                <a
                  href="https://instagram.com/origin_coinguon"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#E8D5B7]/80 hover:text-[#D4A574] transition-colors"
                >
                  @origin_coinguon
                </a>
              </p>
            </div>
            
            {/* Social Icons */}
            <div className="flex gap-3">
              <a 
                href="https://instagram.com/origin_coinguon" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#3D2314] flex items-center justify-center hover:bg-[#8B5A2B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                aria-label="Follow us on Instagram"
              >
                <svg className="w-5 h-5 text-[#E8D5B7]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
              <a 
                href="https://facebook.com/CoiNguon.Coffeehouse" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#3D2314] flex items-center justify-center hover:bg-[#8B5A2B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                aria-label="Follow us on Facebook"
              >
                <svg className="w-5 h-5 text-[#E8D5B7]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                </svg>
              </a>
              <a 
                href="https://www.yelp.com/biz/coi-nguon-origin-coffeehouse-kansas-city" 
                target="_blank" 
                rel="noopener noreferrer"
                className="w-10 h-10 rounded-full bg-[#3D2314] flex items-center justify-center hover:bg-[#8B5A2B] transition-colors focus:outline-none focus:ring-2 focus:ring-[#D4A574]"
                aria-label="Find us on Yelp"
              >
                <svg className="w-5 h-5 text-[#E8D5B7]" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M20.16 12.594l-4.995 1.433c-.96.276-1.74-.8-1.176-1.63l2.905-4.308a1.072 1.072 0 0 1 1.596-.206 9.194 9.194 0 0 1 2.364 3.252 1.073 1.073 0 0 1-.694 1.459zm-3.003 5.995c-.86-.234-1.152-1.323-.46-1.818l3.477-2.484a1.07 1.07 0 0 1 1.564.424 9.2 9.2 0 0 1 .642 3.926 1.073 1.073 0 0 1-1.163.99l-4.06-.038zm-6.093-5.83a1.073 1.073 0 0 1-.94-1.218l.682-5.063a1.071 1.071 0 0 1 1.108-.918 9.186 9.186 0 0 1 3.8 1.288c.48.295.56.96.172 1.386l-3.574 3.874c-.326.354-.878.48-1.248.65zm-.18 2.217c-.024-.92.973-1.526 1.746-1.062l4.037 2.42c.54.323.662 1.07.26 1.544a9.206 9.206 0 0 1-3.193 2.404 1.07 1.07 0 0 1-1.453-.61l-1.397-4.696zm-3.31-2.108c.696-.46 1.653.102 1.653.97v5.12c0 .592-.48 1.072-1.072 1.072a9.17 9.17 0 0 1-3.94-.893 1.072 1.072 0 0 1-.404-1.564l3.763-4.705z"/>
                </svg>
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-8 border-t border-[#3D2314]">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <p className="text-[#E8D5B7]/60 text-sm">
              © {currentYear} Origin Coi Nguon Coffeehouse. All rights reserved.
            </p>
            <p className="text-[#E8D5B7]/40 text-xs">
              Built with ☕ and ❤️
            </p>
          </div>
        </div>
      </div>
    </footer>
  )
}
