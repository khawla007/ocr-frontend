'use client'

import { useState } from 'react'
import SimpleHeader from '@/components/atlys/SimpleHeader'
import Link from 'next/link'

interface Country {
  id: string
  name: string
  flag: string
  description: string
  popularDestinations: string[]
}

const countries: Country[] = [
  {
    id: 'usa',
    name: 'United States',
    flag: '🇺🇸',
    description: 'Visit the land of opportunities with world-famous cities and natural wonders.',
    popularDestinations: ['New York', 'Los Angeles', 'Las Vegas', 'Miami']
  },
  {
    id: 'uk',
    name: 'United Kingdom',
    flag: '🇬🇧',
    description: 'Experience rich history, culture, and modern attractions in the UK.',
    popularDestinations: ['London', 'Edinburgh', 'Manchester', 'Bath']
  },
  {
    id: 'canada',
    name: 'Canada',
    flag: '🇨🇦',
    description: 'Discover breathtaking landscapes and multicultural cities in Canada.',
    popularDestinations: ['Toronto', 'Vancouver', 'Montreal', 'Calgary']
  },
  {
    id: 'australia',
    name: 'Australia',
    flag: '🇦🇺',
    description: 'Explore stunning beaches, unique wildlife, and vibrant cities down under.',
    popularDestinations: ['Sydney', 'Melbourne', 'Brisbane', 'Perth']
  },
  {
    id: 'germany',
    name: 'Germany',
    flag: '🇩🇪',
    description: 'Immerse yourself in German culture, history, and technological innovation.',
    popularDestinations: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt']
  },
  {
    id: 'france',
    name: 'France',
    flag: '🇫🇷',
    description: 'Indulge in French cuisine, art, and the romance of Paris.',
    popularDestinations: ['Paris', 'Nice', 'Lyon', 'Marseille']
  },
  {
    id: 'japan',
    name: 'Japan',
    flag: '🇯🇵',
    description: 'Experience the perfect blend of ancient traditions and cutting-edge technology.',
    popularDestinations: ['Tokyo', 'Kyoto', 'Osaka', 'Hiroshima']
  },
  {
    id: 'singapore',
    name: 'Singapore',
    flag: '🇸🇬',
    description: 'Discover a modern metropolis with diverse cultures and amazing food.',
    popularDestinations: ['Marina Bay', 'Sentosa', 'Chinatown', 'Little India']
  },
  {
    id: 'uae',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    description: 'Experience luxury, innovation, and stunning architecture in the UAE.',
    popularDestinations: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman']
  }
]

export default function CountriesPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredCountries = countries.filter(country =>
    country.name.toLowerCase().includes(searchTerm.toLowerCase())
  )

  return (
    <div className="min-h-screen bg-gray-50">
      <SimpleHeader />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Page Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Choose Your Destination
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Select the country you want to visit and start your visa application process
          </p>
        </div>

        {/* Search Bar */}
        <div className="max-w-2xl mx-auto mb-12">
          <div className="relative">
            <input
              type="text"
              placeholder="Search countries..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-3 pl-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none text-gray-900 placeholder-gray-500"
            />
            <svg
              className="absolute left-4 top-3.5 w-5 h-5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
          </div>
        </div>

        {/* Countries Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {filteredCountries.map((country) => (
            <Link
              key={country.id}
              href={`/countries/${country.id}`}
              className="group bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-lg hover:border-blue-300 transition-all duration-300 overflow-hidden"
            >
              <div className="p-6">
                <div className="flex items-center mb-4">
                  <span className="text-4xl mr-4">{country.flag}</span>
                  <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors">
                    {country.name}
                  </h3>
                </div>

                <p className="text-gray-600 mb-4 line-clamp-2">
                  {country.description}
                </p>

                <div className="mb-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">Popular Destinations:</p>
                  <div className="flex flex-wrap gap-1">
                    {country.popularDestinations.map((destination, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-blue-50 text-blue-700 text-xs rounded-full"
                      >
                        {destination}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center text-blue-600 font-medium group-hover:text-blue-700">
                  <span>View Details</span>
                  <svg
                    className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 5l7 7-7 7"
                    />
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>

        {filteredCountries.length === 0 && (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">🔍</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              No countries found
            </h3>
            <p className="text-gray-600">
              Try adjusting your search term
            </p>
          </div>
        )}

        {/* Call to Action */}
        <div className="mt-16 text-center bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl p-8 text-white">
          <h2 className="text-3xl font-bold mb-4">
            Don't see your destination?
          </h2>
          <p className="text-xl mb-6 opacity-90">
            We're constantly adding new countries. Contact us to learn about upcoming destinations.
          </p>
          <Link
            href="/contact"
            className="inline-block bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
          >
            Contact Us
          </Link>
        </div>
      </div>
    </div>
  )
}