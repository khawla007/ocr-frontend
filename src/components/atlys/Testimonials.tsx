'use client'

import { useState } from 'react'
import { Star, Quote, TrendingUp, Award, Calendar, Globe } from 'lucide-react'

export default function Testimonials() {
  const [hoveredCard, setHoveredCard] = useState<number | null>(null)

  const testimonials = [
    {
      name: "Priya Sharma",
      country: "Vietnam",
      time: "2 hours",
      quote: "Amazing service! Got my Vietnam visa in just 2 hours. The process was smooth and transparent. Highly recommend Atlys!",
      rating: 5,
      avatar: "👩",
      achievement: "Fastest Processing",
      color: "from-pink-500 to-rose-500"
    },
    {
      name: "Rahul Kumar",
      country: "Dubai",
      time: "24 hours",
      quote: "Atlys made my Dubai visa application so simple. Fast processing and excellent support. The team was very helpful throughout.",
      rating: 5,
      avatar: "👨",
      achievement: "Premium Service",
      color: "from-blue-500 to-indigo-500"
    },
    {
      name: "Anjali Patel",
      country: "Thailand",
      time: "3 days",
      quote: "Highly recommended! Professional team and hassle-free experience. Got my Thailand visa without any complications.",
      rating: 5,
      avatar: "👩",
      achievement: "Smooth Process",
      color: "from-green-500 to-teal-500"
    }
  ]

  return (
    <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
      {/* Animated Background */}
      <div className="absolute inset-0">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-purple-200 to-pink-200 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-blue-200 to-cyan-200 rounded-full filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
      </div>

      {/* Floating Elements */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-10 right-20 w-16 h-16 border-4 border-purple-200 rotate-12 animate-spin-slow"></div>
        <div className="absolute bottom-10 left-20 w-20 h-20 border-4 border-blue-200 rounded-full animate-spin-slow-reverse"></div>
      </div>

      <div className="relative max-w-7xl mx-auto z-10">
        {/* Enhanced Header */}
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 animate-fade-in-up">
            Customer <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">Stories</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
            Hear from our <span className="font-bold text-purple-600">happy customers</span> around the world
          </p>
        </div>

        {/* Enhanced 3D Testimonials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className="group perspective-1000 animate-fade-in-up"
              style={{
                animationDelay: `${index * 200 + 400}ms`
              }}
              onMouseEnter={() => setHoveredCard(index)}
              onMouseLeave={() => setHoveredCard(null)}
            >
              <div className={`
                relative h-full transform-gpu transition-all duration-700 ease-out
                ${hoveredCard === index ? 'scale-105 rotateX-5' : 'scale-100'}
              `}>
                {/* Glow Effect */}
                <div className={`
                  absolute -inset-1 bg-gradient-to-r ${testimonial.color} rounded-3xl blur-xl opacity-0
                  group-hover:opacity-60 transition-all duration-700
                `}></div>

                {/* Main Card */}
                <div className="relative bg-white/90 backdrop-blur-md rounded-3xl shadow-2xl border border-white/30 overflow-hidden h-full">
                  {/* Card Background Pattern */}
                  <div className={`absolute inset-0 bg-gradient-to-br ${testimonial.color} opacity-5`}></div>

                  {/* Quote Icon Background */}
                  <div className="absolute top-4 right-4 opacity-10">
                    <Quote className="w-20 h-20 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-700" />
                  </div>

                  <div className="relative p-8 h-full flex flex-col">
                    {/* Achievement Badge */}
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-2">
                        <Award className={`w-5 h-5 bg-gradient-to-r ${testimonial.color} bg-clip-text text-transparent`} />
                        <span className="text-xs font-semibold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent uppercase tracking-wide">
                          {testimonial.achievement}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span className="text-xs text-gray-500">{testimonial.time}</span>
                      </div>
                    </div>

                    {/* Enhanced Rating */}
                    <div className="flex mb-6">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star
                          key={i}
                          className={`
                            w-5 h-5 transition-all duration-300
                            ${i < testimonial.rating
                              ? 'text-yellow-400 fill-yellow-400 transform group-hover:scale-125'
                              : 'text-gray-200'}
                          `}
                        />
                      ))}
                    </div>

                    {/* Enhanced Quote */}
                    <div className="flex-grow mb-6">
                      <p className="text-gray-700 leading-relaxed text-sm italic group-hover:text-gray-800 transition-colors duration-300">
                        "{testimonial.quote}"
                      </p>
                    </div>

                    {/* Enhanced User Info */}
                    <div className="flex items-center justify-between pt-6 border-t border-gray-100">
                      <div className="flex items-center gap-4">
                        <div className={`
                          relative text-3xl transform transition-all duration-500
                          ${hoveredCard === index ? 'scale-125 rotate-12' : 'scale-100'}
                        `}>
                          <div className={`
                            absolute -inset-1 bg-gradient-to-r ${testimonial.color} rounded-full blur opacity-50
                            ${hoveredCard === index ? 'opacity-75' : ''}
                          `}></div>
                          <span className="relative">{testimonial.avatar}</span>
                        </div>
                        <div>
                          <div className="font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                            {testimonial.name}
                          </div>
                          <div className="text-sm text-gray-600 flex items-center gap-1">
                            <span>{testimonial.country}</span>
                            <span className="text-gray-400">•</span>
                            <span className="font-medium">{testimonial.time}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Floating Decorative Elements */}
                    <div className="absolute top-4 left-4 w-6 h-6 bg-gradient-to-br from-purple-200 to-pink-200 rounded-full animate-pulse"></div>
                    <div className="absolute bottom-4 right-4 w-4 h-4 bg-gradient-to-br from-blue-200 to-cyan-200 rounded-lg animate-bounce"></div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Enhanced Stats Section */}
        <div className="bg-white/80 backdrop-blur-md rounded-3xl p-8 border border-white/30 shadow-xl animate-fade-in-up animation-delay-1000">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 text-center">
            {[
              { value: "10,000+", label: "Happy Customers", icon: TrendingUp },
              { value: "98%", label: "Success Rate", icon: Award },
              { value: "24/7", label: "Support Available", icon: Star },
              { value: "50+", label: "Countries Covered", icon: Globe }
            ].map((stat, index) => (
              <div
                key={index}
                className="group transform transition-all duration-300 hover:scale-110"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="relative">
                    <div className="absolute -inset-2 bg-gradient-to-r from-purple-400 to-pink-400 rounded-full blur opacity-0 group-hover:opacity-50 transition-opacity duration-300"></div>
                    <stat.icon className="relative w-8 h-8 text-purple-600 transform group-hover:rotate-12 transition-transform duration-300" />
                  </div>
                  <div className="text-2xl font-bold text-gray-900 group-hover:text-purple-600 transition-colors duration-300">
                    {stat.value}
                  </div>
                  <span className="text-sm font-semibold text-gray-700 group-hover:text-purple-600 transition-colors duration-300">
                    {stat.label}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Floating Particles */}
        <div className="absolute top-10 left-20 w-4 h-4 bg-purple-400 rounded-full animate-bounce"></div>
        <div className="absolute bottom-10 right-20 w-6 h-6 bg-pink-400 rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 right-1/3 w-3 h-3 bg-blue-400 rounded-full animate-bounce animation-delay-3000"></div>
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
        .animation-delay-1000 { animation-delay: 1000ms; }
        .animation-delay-2000 { animation-delay: 2000ms; }
        .animation-delay-3000 { animation-delay: 3000ms; }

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

        .rotateX-5 {
          transform: rotateX(5deg);
        }

        .group-hover\:rotate-12:hover {
          transform: rotate(12deg);
        }

        .group-hover\:rotate-6:hover {
          transform: rotate(6deg);
        }

        .group-hover\:scale-125:hover {
          transform: scale(1.25);
        }
      `}</style>
    </section>
  )
}