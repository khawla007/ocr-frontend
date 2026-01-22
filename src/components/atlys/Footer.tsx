'use client'

import { useState } from 'react'
import { Facebook, Instagram, Twitter, Youtube, Mail, Phone, MapPin, ChevronUp } from 'lucide-react'
import Link from 'next/link'

export default function Footer() {
  const [email, setEmail] = useState('')

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault()
    console.log('Subscribing email:', email)
    setEmail('')
    // Show success message
    alert('Thank you for subscribing to our newsletter!')
  }

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
            {/* Company Section */}
            <div className="lg:col-span-2">
              <div className="mb-6">
                <Link href="/" className="flex items-center group mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center transform group-hover:scale-105 transition-transform duration-200">
                    <span className="text-white font-bold text-lg">A</span>
                  </div>
                  <span className="ml-3 text-2xl font-bold text-white group-hover:text-blue-400 transition-colors duration-200">
                    Atlys
                  </span>
                </Link>
                <p className="text-gray-300 text-sm max-w-sm leading-relaxed">
                  Your trusted partner for fast and reliable visa services worldwide.
                  Making travel documentation simple and transparent since 2019.
                </p>
              </div>

              {/* Contact Information */}
              <div className="space-y-3 text-sm">
                <div className="flex items-center text-gray-300 hover:text-white transition-colors duration-200">
                  <MapPin className="w-4 h-4 mr-2 flex-shrink-0 text-blue-400" />
                  <span>7 Khullar Farms, New Delhi, India</span>
                </div>
                <div className="flex items-center text-gray-300 hover:text-white transition-colors duration-200">
                  <MapPin className="w-4 h-4 mr-2 flex-shrink-0 text-blue-400" />
                  <span>447 Broadway, New York, USA</span>
                </div>
                <div className="flex items-center text-gray-300 hover:text-white transition-colors duration-200">
                  <Mail className="w-4 h-4 mr-2 flex-shrink-0 text-blue-400" />
                  <a href="mailto:support@atlys.com" className="hover:text-blue-400 transition-colors duration-200">
                    support@atlys.com
                  </a>
                </div>
                <div className="flex items-center text-gray-300 hover:text-white transition-colors duration-200">
                  <Phone className="w-4 h-4 mr-2 flex-shrink-0 text-blue-400" />
                  <a href="tel:+919876543210" className="hover:text-blue-400 transition-colors duration-200">
                    +91 98765 43210
                  </a>
                </div>
              </div>

              {/* Social Media */}
              <div className="flex items-center space-x-4 mt-6">
                <a
                  href="https://facebook.com/atlys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-blue-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5" />
                </a>
                <a
                  href="https://instagram.com/atlys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-pink-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                  aria-label="Instagram"
                >
                  <Instagram className="w-5 h-5" />
                </a>
                <a
                  href="https://twitter.com/atlys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-blue-400 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                  aria-label="Twitter"
                >
                  <Twitter className="w-5 h-5" />
                </a>
                <a
                  href="https://youtube.com/atlys"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-10 h-10 bg-gray-800 hover:bg-red-600 rounded-full flex items-center justify-center transition-all duration-300 hover:scale-110"
                  aria-label="YouTube"
                >
                  <Youtube className="w-5 h-5" />
                </a>
              </div>
            </div>

            {/* Products Section */}
            <div>
              <h4 className="text-lg font-semibold text-white mb-6">Products</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Tourist Visa
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Business Visa
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Student Visa
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Work Visa
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Transit Visa
                  </Link>
                </li>
                <li>
                  <Link href="/" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    e-Visa Services
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company Section */}
            <div>
              <h4 className="text-lg font-semibold text-white mb-6">Company</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/about" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    About Us
                  </Link>
                </li>
                <li>
                  <Link href="/blog" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Blog
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/press" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Press
                  </Link>
                </li>
                <li>
                  <Link href="/partners" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Partners
                  </Link>
                </li>
              </ul>
            </div>

            {/* Tools & Support Section */}
            <div>
              <h4 className="text-lg font-semibold text-white mb-6">Support</h4>
              <ul className="space-y-3 text-sm">
                <li>
                  <Link href="/help" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Help Center
                  </Link>
                </li>
                <li>
                  <Link href="/requirements" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Visa Requirements
                  </Link>
                </li>
                <li>
                  <Link href="/track" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Track Application
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link href="/privacy" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link href="/terms" className="text-gray-300 hover:text-blue-400 hover:translate-x-1 transition-all duration-200 inline-block">
                    Terms of Service
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Newsletter Section */}
          <div className="border-t border-gray-700 mt-12 pt-8">
            <div className="max-w-2xl mx-auto text-center">
              <h4 className="text-lg font-semibold text-white mb-2">Stay Updated</h4>
              <p className="text-gray-300 text-sm mb-6 leading-relaxed">
                Subscribe to get updates on new visa services, travel tips, and exclusive offers
              </p>
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 px-4 py-3 bg-gray-800 border border-gray-700 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:border-blue-500 focus:bg-gray-700 focus:ring-2 focus:ring-blue-500/20 transition-all duration-200"
                  required
                />
                <button
                  type="submit"
                  className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-lg font-medium transform hover:scale-105 transition-all duration-200 shadow-lg"
                >
                  Subscribe
                </button>
              </form>
              <p className="text-xs text-gray-500 mt-3">
                Join 50,000+ subscribers. Unsubscribe anytime.
              </p>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-700 py-6">
          <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
            {/* Copyright */}
            <div className="text-sm text-gray-400 text-center sm:text-left">
              © {new Date().getFullYear()} Atlys. All rights reserved. | Built with ❤️ for global travelers
            </div>

            {/* Legal Links */}
            <div className="flex items-center space-x-6 text-sm">
              <Link
                href="/privacy"
                className="text-gray-400 hover:text-white transition-colors duration-200 hover:underline"
              >
                Privacy Policy
              </Link>
              <Link
                href="/terms"
                className="text-gray-400 hover:text-white transition-colors duration-200 hover:underline"
              >
                Terms of Service
              </Link>
              <Link
                href="/cookies"
                className="text-gray-400 hover:text-white transition-colors duration-200 hover:underline"
              >
                Cookie Policy
              </Link>
              <Link
                href="/sitemap"
                className="text-gray-400 hover:text-white transition-colors duration-200 hover:underline"
              >
                Sitemap
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Scroll to Top Button */}
      <button
        onClick={scrollToTop}
        className="fixed bottom-6 right-6 w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white rounded-full flex items-center justify-center shadow-lg transition-all duration-300 hover:scale-110 z-50"
        aria-label="Scroll to top"
      >
        <ChevronUp className="w-6 h-6" />
      </button>
    </footer>
  )
}