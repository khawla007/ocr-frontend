'use client'

import { useState } from 'react'
import Header from './Header'
import Hero from './Hero'
import CountryGrid from './CountryGrid'
import Statistics from './Statistics'
import Testimonials from './Testimonials'
import MediaSection from './MediaSection'
import Footer from './Footer'

export default function AtlysLanding() {
  const [searchTerm, setSearchTerm] = useState('')

  return (
    <div className="min-h-screen bg-white">
      <Header />
      <Hero />
      <CountryGrid searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
      <Statistics />
      <Testimonials />
      <MediaSection />
      <Footer />
    </div>
  )
}