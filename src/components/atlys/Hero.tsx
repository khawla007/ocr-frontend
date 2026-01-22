'use client'

import { useState, useEffect } from 'react'
import { ArrowRight, Search, Globe, Zap, Shield } from 'lucide-react'

export default function Hero() {
  const [currentTextIndex, setCurrentTextIndex] = useState(0)
  const [searchTerm, setSearchTerm] = useState('')
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })

  const rotatingTexts = [
    "Get Your Visa on Time",
    "Fast Visa Service",
    "Your Travel Partner"
  ]

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTextIndex((prev) => (prev + 1) % rotatingTexts.length)
    }, 3000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePosition({ x: e.clientX, y: e.clientY })
    }
    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [])

  return (
    <section className="relative min-h-screen overflow-hidden bg-gradient-to-br from-blue-600 via-purple-600 to-indigo-800 py-20 px-4 sm:px-6 lg:px-8">
      {/* Animated Background Elements */}
      <div className="absolute inset-0">
        {/* Floating orbs */}
        <div className="absolute top-20 left-10 w-32 h-32 bg-blue-400 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse"></div>
        <div className="absolute top-40 right-20 w-40 h-40 bg-purple-400 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-20 left-1/3 w-36 h-36 bg-indigo-400 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-pulse animation-delay-4000"></div>

        {/* Gradient overlays */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent"></div>
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/10 via-purple-500/10 to-indigo-500/10"></div>
      </div>

      {/* Geometric patterns */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 border-4 border-blue-300/20 rounded-full animate-spin-slow"></div>
        <div className="absolute -bottom-40 -left-40 w-96 h-96 border-4 border-purple-300/20 rounded-lg rotate-45 animate-spin-slow-reverse"></div>
      </div>

      <div className="relative max-w-full px-4 sm:px-6 lg:px-8 mx-auto z-10">
        <div className="text-center pt-20">
          {/* Animated headline with 3D effect */}
          <div className="mb-8 perspective-1000">
            <h1
              className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold text-white mb-6 animate-fade-in-up transform-gpu transition-all duration-700 ease-out whitespace-nowrap"
              style={{
                textShadow: '0 10px 40px rgba(0,0,0,0.3), 0 2px 8px rgba(0,0,0,0.2)',
                transform: `perspective(1000px) rotateX(${mousePosition.y * 0.01}deg) rotateY(${mousePosition.x * 0.01}deg)`,
              }}
            >
              <span className="inline-block animate-text-shimmer bg-gradient-to-r from-white via-blue-100 to-purple-100 bg-clip-text text-transparent">
                {rotatingTexts[currentTextIndex]}
              </span>
            </h1>
          </div>

          {/* Enhanced subheadline with glassmorphism */}
          <div className="mb-12 max-w-3xl mx-auto">
            <div className="backdrop-blur-md bg-white/10 rounded-2xl p-8 border border-white/20 shadow-2xl">
              <p className="text-xl md:text-2xl text-white/90 leading-relaxed animate-fade-in-up animation-delay-200">
                Apply for visas to <span className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 to-pink-300">50+ countries</span> with Atlys.
                <span className="block mt-2">Fast processing, transparent pricing, and 24/7 support.</span>
              </p>
            </div>
          </div>

          {/* Enhanced 3D search bar */}
          <div className="max-w-3xl mx-auto mb-16">
            <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-75 group-hover:opacity-100 transition duration-1000 group-hover:duration-200 animate-tilt"></div>
              <div className="relative flex items-center bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl overflow-hidden transform transition-all duration-300 hover:scale-105">
                <div className="pl-6">
                  <Search className="w-6 h-6 text-gray-400 group-hover:text-blue-600 transition-colors" />
                </div>
                <input
                  type="text"
                  placeholder="Search for a country..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="flex-1 py-5 px-4 text-gray-900 placeholder-gray-500 bg-transparent focus:outline-none text-lg"
                />
                <button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white px-8 py-4 m-2 rounded-xl font-medium flex items-center transform transition-all duration-300 hover:scale-105 hover:shadow-xl active:scale-95">
                  <span className="mr-2">Search</span>
                  <ArrowRight className="w-5 h-5 transform transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>

          {/* Enhanced 3D trust indicators */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto mb-16">
            {[
              { value: "99.2%", label: "On-time delivery", icon: Zap },
              { value: "5L+", label: "Visas processed", icon: Globe },
              { value: "4.91★", label: "Customer rating", icon: Shield }
            ].map((stat, index) => (
              <div
                key={index}
                className="group perspective-1000"
                style={{
                  animationDelay: `${index * 100}ms`
                }}
              >
                <div className="backdrop-blur-md bg-white/10 rounded-2xl p-8 border border-white/20 transform transition-all duration-500 hover:scale-105 hover:bg-white/20 hover:shadow-2xl animate-fade-in-up">
                  <div className="text-4xl md:text-5xl font-bold text-white mb-2 group-hover:scale-110 transition-transform duration-300">
                    {stat.value}
                  </div>
                  <div className="text-white/80 text-sm uppercase tracking-wide">{stat.label}</div>
                  <stat.icon className="w-8 h-8 text-white/60 mt-4 mx-auto group-hover:text-white/80 transition-colors" />
                </div>
              </div>
            ))}
          </div>

          {/* Enhanced popular countries with floating effect */}
          <div className="mt-16">
            <div className="text-white/80 text-sm mb-6 tracking-wide uppercase animate-fade-in-up animation-delay-400">Popular destinations:</div>
            <div className="flex flex-wrap justify-center gap-3">
              {['Dubai', 'Singapore', 'Thailand', 'USA', 'UK', 'Canada', 'Australia', 'Malaysia'].map((country, index) => (
                <button
                  key={country}
                  onClick={() => setSearchTerm(country)}
                  className="group relative px-6 py-3 bg-white/10 backdrop-blur-md text-white rounded-full text-sm font-medium border border-white/20 transform transition-all duration-300 hover:scale-110 hover:bg-white/20 hover:shadow-xl hover:-translate-y-1 active:scale-95 animate-fade-in-up"
                  style={{
                    animationDelay: `${index * 50 + 500}ms`
                  }}
                >
                  <span className="relative z-10">{country}</span>
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                </button>
              ))}
            </div>
          </div>

          {/* Floating decorative elements */}
          <div className="absolute top-32 left-20 w-4 h-4 bg-yellow-300 rounded-full animate-bounce animation-delay-1000"></div>
          <div className="absolute bottom-40 right-16 w-6 h-6 bg-pink-300 rounded-full animate-bounce animation-delay-3000"></div>
          <div className="absolute top-1/2 right-1/4 w-3 h-3 bg-green-300 rounded-full animate-pulse"></div>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in-up {
          from {
            opacity: 0;
            transform: translateY(30px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes text-shimmer {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }

        @keyframes spin-slow {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes spin-slow-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        @keyframes tilt {
          0%, 50%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(0.5deg); }
          75% { transform: rotate(-0.5deg); }
        }

        .animate-fade-in-up {
          animation: fade-in-up 1s ease-out forwards;
          opacity: 0;
        }

        .animation-delay-200 { animation-delay: 200ms; }
        .animation-delay-400 { animation-delay: 400ms; }
        .animation-delay-1000 { animation-delay: 1000ms; }
        .animation-delay-3000 { animation-delay: 3000ms; }
        .animation-delay-500 { animation-delay: 500ms; }

        .animation-delay-2000 { animation-delay: 2000ms; }
        .animation-delay-4000 { animation-delay: 4000ms; }

        .animate-text-shimmer {
          background-size: 200% 200%;
          animation: text-shimmer 3s ease-in-out infinite;
        }

        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }

        .animate-spin-slow-reverse {
          animation: spin-slow-reverse 25s linear infinite;
        }

        .animate-tilt {
          animation: tilt 10s ease-in-out infinite;
        }

        .perspective-1000 {
          perspective: 1000px;
        }

        .transform-gpu {
          transform-style: preserve-3d;
          will-change: transform;
        }
      `}</style>
    </section>
  )
}