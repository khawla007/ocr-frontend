'use client'

import { useState } from 'react'
import React from 'react'
import { useRouter } from 'next/navigation'
import { Clock, Users, Star, ArrowRight, Globe } from 'lucide-react'

interface Country {
  name: string
  code: string
  flag: string
  processingTime: string
  visaCount: string
  category: string
  rating?: number
  description?: string
}

const countries: Country[] = [
  { name: 'Dubai', code: 'AE', flag: '🇦🇪', processingTime: '24 hours', visaCount: '250K+', category: 'tourist', rating: 4.9, description: "Experience luxury and innovation" },
  { name: 'Singapore', code: 'SG', flag: '🇸🇬', processingTime: '2 days', visaCount: '180K+', category: 'tourist', rating: 4.8, description: "Garden city with modern charm" },
  { name: 'Thailand', code: 'TH', flag: '🇹🇭', processingTime: '3 days', visaCount: '320K+', category: 'tourist', rating: 4.7, description: "Land of smiles and temples" },
  { name: 'USA', code: 'US', flag: '🇺🇸', processingTime: '5-7 days', visaCount: '150K+', category: 'business', rating: 4.6, description: "Business opportunities await" },
  { name: 'UK', code: 'GB', flag: '🇬🇧', processingTime: '3-5 days', visaCount: '120K+', category: 'tourist', rating: 4.8, description: "History meets modern culture" },
  { name: 'Canada', code: 'CA', flag: '🇨🇦', processingTime: '7-10 days', visaCount: '95K+', category: 'business', rating: 4.7, description: "Innovation and nature combined" },
  { name: 'Australia', code: 'AU', flag: '🇦🇺', processingTime: '2-3 days', visaCount: '85K+', category: 'tourist', rating: 4.9, description: "Adventure down under" },
  { name: 'Malaysia', code: 'MY', flag: '🇲🇾', processingTime: '2 days', visaCount: '200K+', category: 'tourist', rating: 4.6, description: "Cultural diversity paradise" },
  { name: 'Japan', code: 'JP', flag: '🇯🇵', processingTime: '5-7 days', visaCount: '75K+', category: 'tourist', rating: 4.8, description: "Tradition meets technology" },
  { name: 'Germany', code: 'DE', flag: '🇩🇪', processingTime: '4-6 days', visaCount: '110K+', category: 'business', rating: 4.7, description: "European business hub" },
  { name: 'France', code: 'FR', flag: '🇫🇷', processingTime: '4-6 days', visaCount: '98K+', category: 'tourist', rating: 4.8, description: "Art, cuisine, and romance" },
  { name: 'Italy', code: 'IT', flag: '🇮🇹', processingTime: '4-6 days', visaCount: '92K+', category: 'tourist', rating: 4.9, description: "Historical treasures await" }
]

interface CountryGridProps {
  searchTerm: string
  setSearchTerm: (term: string) => void
}

export default function CountryGrid({ searchTerm, setSearchTerm }: CountryGridProps) {
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [hoveredCard, setHoveredCard] = useState<string | null>(null)
  const router = useRouter()

  const filteredCountries = countries.filter(country => {
    const matchesSearch = country.name.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = selectedCategory === 'all' || country.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full filter blur-3xl opacity-30 animate-pulse"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-indigo-200 to-pink-200 rounded-full filter blur-3xl opacity-30 animate-pulse animation-delay-2000"></div>
      </div>

      {/* Geometric Patterns */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-20 left-10 w-32 h-32 border-4 border-blue-300 rotate-45 animate-spin-slow"></div>
        <div className="absolute bottom-20 right-10 w-40 h-40 border-4 border-purple-300 rounded-full animate-spin-slow-reverse"></div>
      </div>

      <div className="relative max-w-7xl mx-auto z-10">
        {/* Enhanced Section Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 animate-fade-in-up">
            Choose Your <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Destination</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
            We offer visa services to <span className="font-bold text-blue-600">50+ countries</span> worldwide with fast processing and competitive rates.
          </p>
        </div>

        {/* Enhanced Category Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-12 animate-fade-in-up animation-delay-400">
          {[
            { key: 'all', label: 'All Visas', icon: Globe },
            { key: 'tourist', label: 'Tourist Visa', icon: Star },
            { key: 'business', label: 'Business Visa', icon: Users }
          ].map((filter) => (
            <button
              key={filter.key}
              onClick={() => setSelectedCategory(filter.key)}
              className={`group relative px-8 py-3 rounded-full text-sm font-medium transform transition-all duration-300 hover:scale-105 ${
                selectedCategory === filter.key
                  ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl'
                  : 'bg-white/80 backdrop-blur-sm text-gray-700 border border-gray-200 hover:bg-white hover:shadow-lg'
              }`}
            >
              <span className="relative z-10 flex items-center gap-2">
                {React.createElement(filter.icon, { className: "w-4 h-4" })}
                {filter.label}
              </span>
              {selectedCategory === filter.key && (
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full blur-lg opacity-50"></div>
              )}
            </button>
          ))}
        </div>

        {/* Enhanced 3D Country Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8 mb-16">
          {filteredCountries.map((country, index) => (
            <div
              key={country.code}
              className="group perspective-1000"
              style={{
                animationDelay: `${index * 100}ms`
              }}
              onMouseEnter={() => setHoveredCard(country.code)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className={`
                relative h-full transform-gpu transition-all duration-700 ease-out
                ${hoveredCard === country.code ? 'scale-105 rotateY-5' : 'scale-100'}
                animate-fade-in-up
              `}>
                {/* Card Glow Effect */}
                <div className={`
                  absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur-lg opacity-0
                  group-hover:opacity-75 transition-all duration-500
                  ${hoveredCard === country.code ? 'opacity-75' : ''}
                `}></div>

                {/* Main Card */}
                <div className="relative bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 overflow-hidden h-full">
                  {/* Card Background Pattern */}
                  <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 to-purple-50/50 opacity-50"></div>

                  <div className="relative p-6 h-full flex flex-col">
                    {/* Country Header with 3D Flag */}
                    <div className="flex items-center justify-between mb-4">
                      <div className={`
                        text-5xl transform transition-all duration-500
                        ${hoveredCard === country.code ? 'scale-125 rotate-12' : 'scale-100'}
                      `}>
                        {country.flag}
                      </div>
                      <div className="relative">
                        <div className={`
                          absolute -inset-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full blur-sm opacity-50
                          ${country.category === 'tourist' ? 'from-green-500 to-blue-500' : 'from-orange-500 to-red-500'}
                        `}></div>
                        <div className="relative bg-white text-xs font-bold px-3 py-1 rounded-full">
                          {country.category === 'tourist' ? '✈️ Tourist' : '💼 Business'}
                        </div>
                      </div>
                    </div>

                    {/* Country Name with Hover Effect */}
                    <h3 className={`
                      text-xl font-bold text-gray-900 mb-2 transition-all duration-300
                      ${hoveredCard === country.code ? 'text-blue-600 translate-x-1' : ''}
                    `}>
                      {country.name}
                    </h3>

                    {/* Country Description */}
                    <p className="text-sm text-gray-600 mb-4 line-clamp-2 group-hover:line-clamp-none transition-all duration-300">
                      {country.description}
                    </p>

                    {/* Enhanced Stats */}
                    <div className="space-y-3 mb-4 flex-grow">
                      <div className="flex items-center justify-between p-2 bg-blue-50/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Clock className="w-4 h-4 text-blue-600" />
                          <span className="text-sm text-gray-600">Processing</span>
                        </div>
                        <span className="text-sm font-bold text-blue-600">{country.processingTime}</span>
                      </div>

                      <div className="flex items-center justify-between p-2 bg-green-50/50 rounded-lg">
                        <div className="flex items-center gap-2">
                          <Users className="w-4 h-4 text-green-600" />
                          <span className="text-sm text-gray-600">Processed</span>
                        </div>
                        <span className="text-sm font-bold text-green-600">{country.visaCount}</span>
                      </div>

                      {country.rating && (
                        <div className="flex items-center justify-between p-2 bg-yellow-50/50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Star className="w-4 h-4 text-yellow-600" />
                            <span className="text-sm text-gray-600">Rating</span>
                          </div>
                          <span className="text-sm font-bold text-yellow-600">{country.rating}★</span>
                        </div>
                      )}
                    </div>

                    {/* Enhanced 3D Action Button */}
                    <div className="relative">
                      <button
                        onClick={() => {
                          // Map country codes to detail page URLs
                          const countryRoutes: { [key: string]: string } = {
                            'US': 'usa',
                            'GB': 'uk',
                            'CA': 'canada',
                            'AU': 'australia',
                            'SG': 'singapore',
                            'AE': 'uae',
                            'DE': 'germany',
                            'FR': 'france',
                            'JP': 'japan'
                          };
                          const route = countryRoutes[country.code];
                          if (route) {
                            router.push(`/countries/${route}`);
                          } else {
                            // For countries without detail pages, redirect to countries list
                            router.push('/countries');
                          }
                        }}
                        className={`
                        w-full py-3 px-6 rounded-xl font-medium transform transition-all duration-300
                        relative overflow-hidden group/btn
                        ${hoveredCard === country.code
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl translate-y-[-2px] hover:scale-105'
                          : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}
                        }
                      `}>
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          Start Application
                          <ArrowRight className={`
                            w-4 h-4 transition-transform duration-300
                            ${hoveredCard === country.code ? 'translate-x-2' : ''}
                          `} />
                        </span>
                        {hoveredCard === country.code && (
                          <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 animate-pulse"></div>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced View All Button */}
        <div className="text-center animate-fade-in-up animation-delay-600">
          <button
            onClick={() => router.push('/countries')}
            className="group relative px-12 py-4 bg-white/80 backdrop-blur-md border-2 border-blue-600 text-blue-600 rounded-xl font-semibold transform transition-all duration-300 hover:scale-105 hover:bg-blue-600 hover:text-white hover:shadow-2xl hover:rotate-1"
          >
            <span className="relative z-10 flex items-center gap-3">
              View All 50+ Countries
              <ArrowRight className="w-5 h-5 transform transition-transform group-hover:translate-x-2" />
            </span>
            <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
          </button>
        </div>

        {/* Floating Decorative Elements */}
        <div className="absolute top-10 right-10 w-4 h-4 bg-blue-400 rounded-full animate-bounce"></div>
        <div className="absolute bottom-20 left-20 w-6 h-6 bg-purple-400 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 left-10 w-3 h-3 bg-green-400 rounded-full animate-bounce animation-delay-1000"></div>
      </div>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(50px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes spin-slow-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }

        .animation-delay-200 { animation-delay: 200ms; }
        .animation-delay-400 { animation-delay: 400ms; }
        .animation-delay-600 { animation-delay: 600ms; }
        .animation-delay-1000 { animation-delay: 1000ms; }
        .animation-delay-2000 { animation-delay: 2000ms; }

        .animate-spin-slow {
          animation: spin-slow 30s linear infinite;
        }

        .animate-spin-slow-reverse {
          animation: spin-slow-reverse 35s linear infinite;
        }

        .perspective-1000 {
          perspective: 1000px;
        }

        .transform-gpu {
          transform-style: preserve-3d;
          will-change: transform;
        }

        .rotateY-5 {
          transform: rotateY(5deg);
        }

        .rotate-1 {
          transform: rotate(1deg);
        }

        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }

        .group-hover\:line-clamp-none:hover {
          -webkit-line-clamp: unset;
        }
      `}</style>
    </section>
  )
}