'use client'

import { useState } from 'react'
import { useParams, useRouter } from 'next/navigation'
import SimpleHeader from '@/components/atlys/SimpleHeader'
import Link from 'next/link'
import PassportOCRUpload from '@/components/visa/PassportOCRUpload'

interface CountryDetails {
  id: string
  name: string
  flag: string
  description: string
  visaInfo: {
    processingTime: string
    validity: string
    stayDuration: string
    requirements: string[]
  }
  popularDestinations: string[]
  additionalInfo: {
    currency: string
    language: string[]
    timezone: string
    bestTimeToVisit: string
  }
}

const countryDetails: Record<string, CountryDetails> = {
  usa: {
    id: 'usa',
    name: 'United States',
    flag: '🇺🇸',
    description: 'The United States offers diverse experiences from bustling cities to stunning national parks. Whether you want to explore the iconic streets of New York, the beaches of California, or the natural wonders of the Grand Canyon, the USA has something for every traveler.',
    visaInfo: {
      processingTime: '3-5 business days',
      validity: 'Up to 10 years',
      stayDuration: 'Up to 6 months per visit',
      requirements: [
        'Valid passport',
        'Recent passport photograph',
        'Proof of financial stability',
        'Travel itinerary',
        'Employment verification'
      ]
    },
    popularDestinations: ['New York', 'Los Angeles', 'Las Vegas', 'Miami', 'San Francisco', 'Chicago'],
    additionalInfo: {
      currency: 'USD ($)',
      language: ['English'],
      timezone: 'Multiple (UTC-10 to UTC-4)',
      bestTimeToVisit: 'Spring (March-May) and Fall (September-November)'
    }
  },
  uk: {
    id: 'uk',
    name: 'United Kingdom',
    flag: '🇬🇧',
    description: 'Experience the rich history and culture of the United Kingdom. From the royal palaces and museums of London to the Scottish Highlands and ancient castles, the UK offers a perfect blend of tradition and modernity.',
    visaInfo: {
      processingTime: '15-20 working days',
      validity: 'Up to 10 years',
      stayDuration: 'Up to 6 months per visit',
      requirements: [
        'Valid passport',
        'Bank statements',
        'Proof of accommodation',
        'Travel insurance',
        'Purpose of visit documentation'
      ]
    },
    popularDestinations: ['London', 'Edinburgh', 'Manchester', 'Bath', 'Oxford', 'Cambridge'],
    additionalInfo: {
      currency: 'GBP (£)',
      language: ['English'],
      timezone: 'GMT (UTC+0)',
      bestTimeToVisit: 'May to September'
    }
  },
  canada: {
    id: 'canada',
    name: 'Canada',
    flag: '🇨🇦',
    description: 'Discover the breathtaking beauty of Canada, from pristine wilderness to vibrant multicultural cities. Experience friendly hospitality, outdoor adventures, and world-class cuisine in the Great White North.',
    visaInfo: {
      processingTime: '14-30 days',
      validity: 'Up to 10 years',
      stayDuration: 'Up to 6 months per visit',
      requirements: [
        'Valid passport',
        'Proof of funds',
        'Letter of invitation (if applicable)',
        'Travel medical insurance',
        'No criminal record'
      ]
    },
    popularDestinations: ['Toronto', 'Vancouver', 'Montreal', 'Calgary', 'Quebec City', 'Niagara Falls'],
    additionalInfo: {
      currency: 'CAD ($)',
      language: ['English', 'French'],
      timezone: 'Multiple (UTC-3.5 to UTC-8)',
      bestTimeToVisit: 'June to September'
    }
  },
  australia: {
    id: 'australia',
    name: 'Australia',
    flag: '🇦🇺',
    description: 'Explore stunning beaches, unique wildlife, and vibrant cities down under. From the iconic Sydney Opera House to the Great Barrier Reef, Australia offers unforgettable experiences.',
    visaInfo: {
      processingTime: '2-4 weeks',
      validity: 'Up to 1 year',
      stayDuration: 'Up to 3 months per visit',
      requirements: [
        'Valid passport',
        'Proof of funds',
        'Travel insurance',
        'Good character certificate',
        'Health examination'
      ]
    },
    popularDestinations: ['Sydney', 'Melbourne', 'Brisbane', 'Perth', 'Adelaide', 'Cairns'],
    additionalInfo: {
      currency: 'AUD ($)',
      language: ['English'],
      timezone: 'Multiple (UTC+8 to UTC+10)',
      bestTimeToVisit: 'September to November, March to May'
    }
  },
  germany: {
    id: 'germany',
    name: 'Germany',
    flag: '🇩🇪',
    description: 'Immerse yourself in German culture, history, and technological innovation. From Berlin\'s vibrant art scene to Bavaria\'s castles, Germany offers diverse experiences.',
    visaInfo: {
      processingTime: '10-15 working days',
      validity: 'Up to 5 years',
      stayDuration: 'Up to 90 days per visit',
      requirements: [
        'Valid passport',
        'Proof of accommodation',
        'Travel insurance',
        'Proof of financial means',
        'Return flight confirmation'
      ]
    },
    popularDestinations: ['Berlin', 'Munich', 'Hamburg', 'Frankfurt', 'Cologne', 'Heidelberg'],
    additionalInfo: {
      currency: 'EUR (€)',
      language: ['German', 'English'],
      timezone: 'CET (UTC+1)',
      bestTimeToVisit: 'May to September'
    }
  },
  france: {
    id: 'france',
    name: 'France',
    flag: '🇫🇷',
    description: 'Indulge in French cuisine, art, and the romance of Paris. From the Eiffel Tower to the French Riviera, France offers timeless elegance and rich cultural heritage.',
    visaInfo: {
      processingTime: '2-3 weeks',
      validity: 'Up to 5 years',
      stayDuration: 'Up to 90 days per visit',
      requirements: [
        'Valid passport',
        'Proof of accommodation',
        'Travel insurance',
        'Proof of financial means',
        'Return flight confirmation'
      ]
    },
    popularDestinations: ['Paris', 'Nice', 'Lyon', 'Marseille', 'Bordeaux', 'Strasbourg'],
    additionalInfo: {
      currency: 'EUR (€)',
      language: ['French', 'English'],
      timezone: 'CET (UTC+1)',
      bestTimeToVisit: 'April to June, September to October'
    }
  },
  japan: {
    id: 'japan',
    name: 'Japan',
    flag: '🇯🇵',
    description: 'Experience the perfect blend of ancient traditions and cutting-edge technology. From historic temples in Kyoto to neon lights in Tokyo, Japan offers unique cultural experiences.',
    visaInfo: {
      processingTime: '5-10 business days',
      validity: 'Up to 90 days for tourism',
      stayDuration: 'Up to 90 days per visit',
      requirements: [
        'Valid passport',
        'Proof of accommodation',
        'Travel insurance',
        'Proof of financial means',
        'Return flight confirmation'
      ]
    },
    popularDestinations: ['Tokyo', 'Kyoto', 'Osaka', 'Hiroshima', 'Nara', 'Hokkaido'],
    additionalInfo: {
      currency: 'JPY (¥)',
      language: ['Japanese', 'English'],
      timezone: 'JST (UTC+9)',
      bestTimeToVisit: 'March to May, September to November'
    }
  },
  singapore: {
    id: 'singapore',
    name: 'Singapore',
    flag: '🇸🇬',
    description: 'Discover a modern metropolis with diverse cultures and amazing food. From Gardens by the Bay to Sentosa Island, Singapore offers world-class attractions and safety.',
    visaInfo: {
      processingTime: '1-3 business days',
      validity: 'Up to 2 years',
      stayDuration: 'Up to 90 days per visit',
      requirements: [
        'Valid passport',
        'Proof of accommodation',
        'Return flight confirmation',
        'Proof of financial means'
      ]
    },
    popularDestinations: ['Marina Bay', 'Sentosa', 'Chinatown', 'Little India', 'Orchard Road', 'Botanic Gardens'],
    additionalInfo: {
      currency: 'SGD ($)',
      language: ['English', 'Mandarin', 'Malay', 'Tamil'],
      timezone: 'SGT (UTC+8)',
      bestTimeToVisit: 'February to April, July to September'
    }
  },
  uae: {
    id: 'uae',
    name: 'United Arab Emirates',
    flag: '🇦🇪',
    description: 'Experience luxury, innovation, and stunning architecture in the UAE. From Dubai\'s Burj Khalifa to Abu Dhabi\'s cultural sites, the UAE offers modern marvels and traditional charm.',
    visaInfo: {
      processingTime: '2-5 working days',
      validity: 'Up to 30 days on arrival',
      stayDuration: 'Up to 30 days per visit',
      requirements: [
        'Valid passport',
        'Proof of accommodation',
        'Travel insurance',
        'Proof of financial means',
        'Return flight confirmation'
      ]
    },
    popularDestinations: ['Dubai', 'Abu Dhabi', 'Sharjah', 'Ajman', 'Ras Al Khaimah', 'Fujairah'],
    additionalInfo: {
      currency: 'AED (د.إ)',
      language: ['Arabic', 'English'],
      timezone: 'GST (UTC+4)',
      bestTimeToVisit: 'November to March'
    }
  }
}

export default function CountryDetailsPage() {
  const params = useParams()
  const router = useRouter()
  const [showStartApplication, setShowStartApplication] = useState(false)

  const countryId = params.id as string
  const country = countryDetails[countryId]

  if (!country) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SimpleHeader />
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">Country Not Found</h1>
            <p className="text-xl text-gray-600 mb-8">
              The country you're looking for doesn't exist or isn't available yet.
            </p>
            <Link
              href="/countries"
              className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors"
            >
              Back to Countries
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const handleStartApplication = () => {
    setShowStartApplication(true)
  }

  if (showStartApplication) {
    return (
      <div className="min-h-screen bg-gray-50">
        <SimpleHeader />
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="mb-8">
            <button
              onClick={() => setShowStartApplication(false)}
              className="text-blue-600 hover:text-blue-700 font-medium mb-4"
            >
              ← Back to {country.name} Details
            </button>
            <h1 className="text-3xl font-bold text-gray-900">
              Visa Application for {country.flag} {country.name}
            </h1>
            <p className="text-gray-600 mt-2">
              Upload your passport to automatically fill in your application form
            </p>
          </div>

          <PassportOCRUpload
            onPassportScanned={(passportData) => {
              console.log('Passport scanned:', passportData)
              // Transform to format expected by /visa-application/page.tsx
              // passportData is {documents: [...], processingComplete: true}
              // We need {front: {fields: {...}}, processingComplete: true}
              if (typeof window !== 'undefined' && passportData.documents?.[0]?.data) {
                const transformedData = {
                  front: {
                    fields: passportData.documents[0].data
                  },
                  processingComplete: true
                }
                console.log('Transformed data for localStorage:', transformedData)
                localStorage.setItem('passportOCRData', JSON.stringify(transformedData))
              }
              router.push(`/visa-application?country=${countryId}&passportScanned=true`)
            }}
          />
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <SimpleHeader />

      {/* Hero Section */}
      <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="flex items-center mb-6">
            <span className="text-6xl mr-6">{country.flag}</span>
            <div>
              <h1 className="text-4xl font-bold mb-2">{country.name}</h1>
              <p className="text-xl opacity-90">Apply for your visa with Atlys</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Description */}
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4">About {country.name}</h2>
              <p className="text-gray-600 leading-relaxed">
                {country.description}
              </p>
            </div>

            {/* Popular Destinations */}
            <div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">Popular Destinations</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {country.popularDestinations.map((destination, index) => (
                  <div key={index} className="bg-white p-4 rounded-lg border border-gray-200">
                    <p className="font-medium text-gray-900">{destination}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Visa Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Visa Information</h3>
              <div className="space-y-4">
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">Processing Time:</span>
                  <span className="text-gray-900">{country.visaInfo.processingTime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">Validity:</span>
                  <span className="text-gray-900">{country.visaInfo.validity}</span>
                </div>
                <div className="flex justify-between">
                  <span className="font-medium text-gray-700">Stay Duration:</span>
                  <span className="text-gray-900">{country.visaInfo.stayDuration}</span>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-medium text-gray-900 mb-3">Requirements:</h4>
                <ul className="space-y-2">
                  {country.visaInfo.requirements.map((requirement, index) => (
                    <li key={index} className="flex items-start">
                      <span className="text-green-500 mr-2">✓</span>
                      <span className="text-gray-600">{requirement}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Additional Information */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Additional Information</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <span className="font-medium text-gray-700">Currency:</span>
                  <p className="text-gray-900">{country.additionalInfo.currency}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Language:</span>
                  <p className="text-gray-900">{country.additionalInfo.language.join(', ')}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Timezone:</span>
                  <p className="text-gray-900">{country.additionalInfo.timezone}</p>
                </div>
                <div>
                  <span className="font-medium text-gray-700">Best Time to Visit:</span>
                  <p className="text-gray-900">{country.additionalInfo.bestTimeToVisit}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Start Application Card */}
            <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl shadow-lg p-6 text-white sticky top-24">
              <h3 className="text-xl font-bold mb-4">Ready to Apply?</h3>
              <p className="mb-6 opacity-90">
                Start your visa application for {country.name} with our fast and secure process.
              </p>

              <button
                onClick={handleStartApplication}
                className="w-full bg-white text-blue-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors flex items-center justify-center space-x-2"
              >
                <span>Start Application</span>
                <svg
                  className="w-5 h-5"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M13 7l5 5m0 0l-5 5m5-5H6"
                  />
                </svg>
              </button>

              <div className="mt-6 space-y-3">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm">Quick online application</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm">Passport OCR scanning</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm">Expert assistance</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                    <svg className="w-3 h-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                    </svg>
                  </div>
                  <span className="text-sm">Fast processing</span>
                </div>
              </div>
            </div>

            {/* Help Card */}
            <div className="mt-6 bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h4 className="font-bold text-gray-900 mb-3">Need Help?</h4>
              <p className="text-gray-600 text-sm mb-4">
                Our visa experts are here to assist you with any questions about your application.
              </p>
              <Link
                href="/contact"
                className="text-blue-600 hover:text-blue-700 font-medium text-sm flex items-center"
              >
                Contact Support
                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}