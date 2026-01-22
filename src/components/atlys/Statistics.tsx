'use client'

import { useState, useEffect } from 'react'
import { TrendingUp, Users, Star, Zap, Award, Globe } from 'lucide-react'

export default function Statistics() {
  const [counters, setCounters] = useState<{
    delivery: number | string
    visas: number
    rating: number | string
  }>({
    delivery: 0,
    visas: 0,
    rating: 0
  })
  const [isAnimated, setIsAnimated] = useState(false)

  const targetValues = {
    delivery: 99.2,
    visas: 500,
    rating: 4.91
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsAnimated(true)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  useEffect(() => {
    if (!isAnimated) return

    const duration = 2000
    const steps = 60
    const interval = duration / steps

    const animateCounter = () => {
      let currentStep = 0

      const counter = setInterval(() => {
        currentStep++
        const progress = currentStep / steps

        // Easing function for smooth animation
        const easeOutQuart = 1 - Math.pow(1 - progress, 4)

        setCounters({
          delivery: (targetValues.delivery * easeOutQuart).toFixed(1),
          visas: Math.floor(targetValues.visas * easeOutQuart),
          rating: (targetValues.rating * easeOutQuart).toFixed(2)
        })

        if (currentStep >= steps) {
          clearInterval(counter)
          setCounters({
            delivery: targetValues.delivery.toFixed(1),
            visas: targetValues.visas,
            rating: targetValues.rating.toFixed(2)
          })
        }
      }, interval)
    }

    animateCounter()
  }, [isAnimated])

  const stats = [
    {
      value: counters.delivery + '%',
      label: 'On-time Delivery',
      description: 'We deliver your visa on time, every time',
      icon: TrendingUp,
      color: 'from-blue-500 to-cyan-500',
      bgGlow: 'from-blue-400/20 to-cyan-400/20'
    },
    {
      value: counters.visas + 'L+',
      label: 'Visas Processed',
      description: 'Happy customers across the globe',
      icon: Users,
      color: 'from-purple-500 to-pink-500',
      bgGlow: 'from-purple-400/20 to-pink-400/20'
    },
    {
      value: counters.rating + '★',
      label: 'Customer Rating',
      description: 'Excellent service guaranteed',
      icon: Star,
      color: 'from-yellow-500 to-orange-500',
      bgGlow: 'from-yellow-400/20 to-orange-400/20'
    }
  ]

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-gradient-to-tl from-yellow-200 to-orange-200 rounded-full filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-16 h-16 border-4 border-blue-200 rotate-45 animate-spin-slow"></div>
        <div className="absolute bottom-20 right-10 w-20 h-20 border-4 border-purple-200 rounded-full animate-spin-slow-reverse"></div>
        <div className="absolute top-1/2 left-1/3 w-12 h-12 bg-gradient-to-br from-yellow-300 to-orange-300 rounded-lg animate-bounce"></div>
      </div>

      <div className="relative max-w-7xl mx-auto z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 animate-fade-in-up">
            Why Choose <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Atlys</span>?
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
            Trusted by <span className="font-bold text-blue-600">millions</span> of travelers worldwide
          </p>
        </div>

        {/* Enhanced 3D Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {stats.map((stat, index) => (
            <div
              key={index}
              className="group perspective-1000 animate-fade-in-up"
              style={{
                animationDelay: `${index * 200 + 400}ms`
              }}
            >
              <div className="relative h-full transform-gpu transition-all duration-700 hover:scale-105 hover:rotateY-3">
                {/* Glow Effect */}
                <div className={`
                  absolute -inset-1 bg-gradient-to-r ${stat.color} rounded-3xl blur-xl opacity-0
                  group-hover:opacity-50 transition-all duration-700
                `}></div>

                {/* Main Card */}
                <div className="relative bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl border border-white/30 overflow-hidden h-full">
                  {/* Card Background Pattern */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${stat.bgGlow} opacity-50`}></div>

                  {/* Floating Icon Background */}
                  <div className="absolute top-4 right-4 opacity-10">
                    <stat.icon className="w-24 h-24 transform group-hover:scale-110 group-hover:rotate-12 transition-all duration-700" />
                  </div>

                  <div className="relative p-8 h-full flex flex-col">
                    {/* Animated Counter */}
                    <div className="text-center mb-6">
                      <div className={`
                        text-6xl md:text-7xl font-bold mb-4 transition-all duration-700
                        bg-gradient-to-r ${stat.color} bg-clip-text text-transparent
                        group-hover:scale-110
                        animate-number-glow
                      `}>
                        {stat.value}
                      </div>
                    </div>

                    {/* Label with Icon */}
                    <div className="flex items-center justify-center gap-3 mb-4">
                      <stat.icon className={`w-6 h-6 text-blue-600 group-hover:scale-125 group-hover:rotate-12 transition-all duration-700`} />
                      <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                        {stat.label}
                      </h3>
                    </div>

                    {/* Description */}
                    <p className="text-gray-600 text-center leading-relaxed group-hover:text-gray-700 transition-colors duration-300">
                      {stat.description}
                    </p>

                    {/* Decorative Elements */}
                    <div className="absolute top-4 left-4 w-8 h-8 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-4 right-4 w-6 h-6 bg-gradient-to-br from-yellow-200 to-orange-200 rounded-lg animate-bounce animation-delay-1000"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Trust Indicators */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-white/30 shadow-xl animate-fade-in-up animation-delay-1000">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { icon: Award, label: "Award Winning" },
              { icon: Globe, label: "Global Coverage" },
              { icon: Zap, label: "Fast Processing" },
              { icon: Star, label: "Top Rated" }
            ].map((item, index) => (
              <div
                key={index}
                className="group transform transition-all duration-300 hover:scale-110"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                    <item.icon className="relative w-8 h-8 text-blue-600 transform group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-600 transition-colors duration-300">
                    {item.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Particles */}
        <div className="absolute top-10 right-20 w-4 h-4 bg-blue-400 rounded-full animate-bounce"></div>
        <div className="absolute bottom-10 left-20 w-6 h-6 bg-purple-400 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 right-1/3 w-3 h-3 bg-yellow-400 rounded-full animate-bounce animation-delay-2000"></div>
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

        @keyframes number-glow {
          0%, 100% { filter: brightness(1); }
          50% { filter: brightness(1.2); }
        }

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }

        .animation-delay-200 { animation-delay: 200ms; }
        .animation-delay-400 { animation-delay: 400ms; }
        .animation-delay-1000 { animation-delay: 1000ms; }
        .animation-delay-2000 { animation-delay: 2000ms; }

        .animate-spin-slow {
          animation: spin-slow 30s linear infinite;
        }

        .animate-spin-slow-reverse {
          animation: spin-slow-reverse 35s linear infinite;
        }

        .animate-number-glow {
          animation: number-glow 2s ease-in-out infinite;
        }

        .perspective-1000 {
          perspective: 1000px;
        }

        .transform-gpu {
          transform-style: preserve-3d;
          will-change: transform;
        }

        .rotateY-3 {
          transform: rotateY(3deg);
        }

        .group-hover\:rotateY-3:hover {
          transform: rotateY(3deg);
        }

        .group-hover\:rotate-12:hover {
          transform: rotate(12deg);
        }
      `}</style>
    </section>
  )
}