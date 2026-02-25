'use client'

import Link from 'next/link'
import { useState, useEffect } from 'react'
import { EditableText } from '@/components/editable/EditableText'

export default function Header() {
  const [isOpen, setIsOpen] = useState(false)
  const [isScrolled, setIsScrolled] = useState(false)

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20)
    }
    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  // Close menu on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsOpen(false)
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [])

  // Prevent body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = ''
    }
    return () => {
      document.body.style.overflow = ''
    }
  }, [isOpen])

  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/about', label: 'Our Story' },
    { href: '/menu', label: 'Menu' },
    { href: '/contact', label: 'Visit' },
  ]

  return (
    <header 
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled ? 'shadow-sm' : ''
      }`}
      style={{ backgroundColor: '#FAF6F1' }}
    >
      {/* Skip Link */}
      <a 
        href="#main-content" 
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 bg-[#3D2314] text-white px-4 py-2 rounded z-[60]"
      >
        Skip to main content
      </a>

      <nav className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <div className="flex justify-between items-center h-20">
          {/* Logo */}
          <Link 
            href="/" 
            className="flex flex-col items-center focus:outline-none focus:ring-2 focus:ring-[#8B5A2B] rounded-sm p-1"
          >
            <EditableText
              contentKey="site_name"
              defaultValue="ORIGIN"
              as="span"
              className="font-heading text-2xl font-bold text-[#3D2314] tracking-wide"
            />
            <span className="text-xs tracking-[0.3em] text-[#8B5A2B] uppercase">Cội Nguồn</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-8">
            {navLinks.map((link) => (
              <Link 
                key={link.href}
                href={link.href} 
                className="text-[#2C1810] hover:text-[#8B5A2B] transition-colors link-underline py-1 focus:outline-none focus:ring-2 focus:ring-[#8B5A2B] rounded-sm px-1"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* CTA Button - Desktop */}
          <Link 
            href="/contact" 
            className="hidden sm:block btn-primary"
          >
            Find Us
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="md:hidden p-2 text-[#3D2314] focus:outline-none focus:ring-2 focus:ring-[#8B5A2B] rounded-sm min-w-[44px] min-h-[44px] flex items-center justify-center"
            aria-expanded={isOpen}
            aria-controls="mobile-menu"
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            ) : (
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            )}
          </button>
        </div>
      </nav>

      {/* Decorative border */}
      <div className="h-px bg-gradient-to-r from-transparent via-[#D4A574] to-transparent"></div>

      {/* Mobile Menu - Full Screen Overlay */}
      {isOpen && (
        <div 
          id="mobile-menu"
          className="fixed inset-0 z-[200] md:hidden"
          style={{ backgroundColor: '#FAF6F1' }}
        >
          <div className="flex flex-col h-full w-full" style={{ backgroundColor: '#FAF6F1' }}>
            {/* Header with logo and close button */}
            <div className="flex justify-between items-center p-4 border-b border-[#E8D5B7]" style={{ backgroundColor: '#FAF6F1' }}>
              <Link href="/" onClick={() => setIsOpen(false)} className="flex flex-col">
                <span className="font-heading text-xl font-bold text-[#3D2314]">ORIGIN</span>
                <span className="text-xs tracking-[0.2em] text-[#8B5A2B] uppercase">Cội Nguồn</span>
              </Link>
              <button
                onClick={() => setIsOpen(false)}
                className="p-2 text-[#3D2314] focus:outline-none focus:ring-2 focus:ring-[#8B5A2B] rounded-sm min-w-[44px] min-h-[44px] flex items-center justify-center"
                aria-label="Close menu"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* Navigation Links */}
            <nav className="flex-1 px-6 py-8" style={{ backgroundColor: '#FAF6F1' }} aria-label="Mobile navigation">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className="block py-4 text-xl text-[#2C1810] hover:text-[#8B5A2B] transition-colors border-b border-[#E8D5B7] focus:outline-none focus:ring-2 focus:ring-[#8B5A2B]"
                >
                  {link.label}
                </Link>
              ))}
            </nav>

            {/* CTA in mobile menu */}
            <div className="p-6 border-t border-[#E8D5B7]" style={{ backgroundColor: '#FAF6F1' }}>
              <Link 
                href="/contact" 
                onClick={() => setIsOpen(false)}
                className="btn-primary block text-center text-lg py-4"
              >
                Find Us
              </Link>
            </div>
          </div>
        </div>
      )}
    </header>
  )
}
