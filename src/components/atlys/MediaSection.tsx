'use client'

import { useState } from 'react'
import { TrendingUp, Globe, Zap, Award, Newspaper, Video, Radio, Wifi } from 'lucide-react'

export default function MediaSection() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)

  const mediaOutlets = [
    {
      name: "Times of India",
      category: "News",
      icon: Newspaper,
      color: "from-red-500 to-orange-500",
      bgColor: "from-red-50 to-orange-50"
    },
    {
      name: "Economic Times",
      category: "Financial",
      icon: TrendingUp,
      color: "from-blue-500 to-indigo-500",
      bgColor: "from-blue-50 to-indigo-50"
    },
    {
      name: "Hindustan Times",
      category: "News",
      icon: Globe,
      color: "from-green-500 to-teal-500",
      bgColor: "from-green-50 to-teal-50"
    },
    {
      name: "The Hindu",
      category: "News",
      icon: Newspaper,
      color: "from-purple-500 to-pink-500",
      bgColor: "from-purple-50 to-pink-50"
    },
    {
      name: "Business Standard",
      category: "Financial",
      icon: TrendingUp,
      color: "from-yellow-500 to-orange-500",
      bgColor: "from-yellow-50 to-orange-50"
    },
    {
      name: "Moneycontrol",
      category: "Financial",
      icon: Award,
      color: "from-indigo-500 to-purple-500",
      bgColor: "from-indigo-50 to-purple-50"
    },
    {
      name: "ET Now",
      category: "News",
      icon: Video,
      color: "from-pink-500 to-red-500",
      bgColor: "from-pink-50 to-red-50"
    },
    {
      name: "CNBC TV18",
      category: "News",
      icon: Video,
      color: "from-blue-600 to-cyan-500",
      bgColor: "from-blue-50 to-cyan-50"
    },
    {
      name: "NDTV",
      category: "News",
      icon: Radio,
      color: "from-orange-500 to-red-500",
      bgColor: "from-orange-50 to-red-50"
    },
    {
      name: "India Today",
      category: "News",
      icon: Globe,
      color: "from-teal-500 to-blue-500",
      bgColor: "from-teal-50 to-blue-50"
    },
    {
      name: "The Wire",
      category: "News",
      icon: Wifi,
      color: "from-gray-600 to-gray-800",
      bgColor: "from-gray-50 to-gray-100"
    },
    {
      name: "Scroll.in",
      category: "News",
      icon: Zap,
      color: "from-emerald-500 to-green-600",
      bgColor: "from-emerald-50 to-green-50"
    }
  ]

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-blue-200 to-purple-200 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-indigo-200 to-pink-200 rounded-full filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      <div className="relative max-w-7xl mx-auto z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 animate-fade-in-up">
            As Seen In <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Media</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
            Trusted by <span className="font-bold text-blue-600">leading media publications</span> worldwide
          </p>
        </div>

        {/* Enhanced Media Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {mediaOutlets.map((outlet, index) => (
            <div
              key={index}
              className="group perspective-1000 animate-fade-in-up"
              style={{
                animationDelay: `${index * 100}ms`
              }}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className={`
                relative h-full transform-gpu transition-all duration-700 ease-out
                ${hoveredCard === index ? 'scale-105 rotateY-5' : 'scale-100'}
              `}>
                {/* Glow Effect */}
                <div className={`
                  absolute -inset-1 bg-gradient-to-r ${outlet.color} rounded-2xl blur-lg opacity-0
                  group-hover:opacity-50 transition-all duration-700
                  ${hoveredCard === index ? 'opacity-50' : ''}
                `}></div>

                {/* Main Card */}
                <div className="relative bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/30 overflow-hidden h-full">
                  {/* Card Background Pattern */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${outlet.bgColor} opacity-50`}></div>

                  <div className="relative p-6 h-full flex flex-col items-center justify-center">
                    {/* Icon with animated background */}
                    <div className="relative mb-4">
                      <div className={`
                        absolute -inset-3 bg-gradient-to-r ${outlet.color} rounded-full blur opacity-0
                        group-hover:opacity-30 transition-opacity duration-700
                      `}></div>
                      <div className={`
                        relative w-16 h-16 rounded-full bg-gradient-to-r ${outlet.color}
                        flex items-center justify-center transform transition-all duration-300
                        group-hover:scale-110 group-hover:rotate-12
                      `}>
                        <outlet.icon className="w-8 h-8 text-white" />
                      </div>
                    </div>

                    {/* Media Name */}
                    <h3 className="text-sm font-bold text-gray-900 text-center mb-2 group-hover:text-blue-600 transition-colors duration-300">
                      {outlet.name}
                    </h3>

                    {/* Category Badge */}
                    <div className={`
                      px-3 py-1 rounded-full text-xs font-medium
                      bg-gradient-to-r ${outlet.color} text-white
                      transform transition-all duration-300
                      group-hover:scale-110
                    `}>
                      {outlet.category}
                    </div>

                    {/* Floating Decorative Elements */}
                    <div className="absolute top-2 right-2 w-3 h-3 bg-gradient-to-br from-blue-400 to-purple-400 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-2 left-2 w-2 h-2 bg-gradient-to-br from-green-400 to-blue-400 rounded-lg animate-bounce"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Additional Stats Section */}
        <div className="mt-16 bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-white/30 shadow-xl animate-fade-in-up animation-delay-1000">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            {[
              { value: "50M+", label: "Reach", icon: Globe },
              { value: "12", label: "Countries", icon: TrendingUp },
              { value: "24/7", label: "Coverage", icon: Zap }
            ].map((stat, index) => (
              <div
                key={index}
                className="group transform transition-all duration-300 hover:scale-110"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-blue-400 to-purple-400 rounded-full blur opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                    <stat.icon className="relative w-8 h-8 text-blue-600 transform group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                    {stat.value}
                  </div>
                  <span className="text-sm font-semibold text-gray-700 group-hover:text-blue-600 transition-colors duration-300">
                    {stat.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Particles */}
        <div className="absolute top-10 left-20 w-4 h-4 bg-blue-400 rounded-full animate-bounce"></div>
        <div className="absolute bottom-20 right-20 w-6 h-6 bg-purple-400 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 right-1/3 w-3 h-3 bg-green-400 rounded-full animate-bounce animation-delay-1000"></div>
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

        .animate-fade-in-up {
          animation: fade-in-up 0.8s ease-out forwards;
          opacity: 0;
        }

        .animation-delay-200 { animation-delay: 200ms; }
        .animation-delay-1000 { animation-delay: 1000ms; }
        .animation-delay-2000 { animation-delay: 2000ms; }
        .animation-delay-1000 { animation-delay: 1000ms; }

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
      `}</style>
    </section>
  )
}