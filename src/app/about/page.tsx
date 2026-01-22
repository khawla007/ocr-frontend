'use client'

import { useState, useEffect } from 'react'
import { ArrowRight, Users, Globe, Award, Clock, Shield, Zap, Heart, Target, TrendingUp } from 'lucide-react'
import Link from 'next/link'
import Header from '@/components/atlys/Header'
import Footer from '@/components/atlys/Footer'

export default function AboutPage() {
  const [animatedStats, setAnimatedStats] = useState({
    countries: 0,
    visas: 0,
    customers: 0,
    support: 0
  })

  const targetStats = {
    countries: 50,
    visas: 500,
    customers: 10,
    support: 24
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      const duration = 2000
      const steps = 60
      const interval = duration / steps

      let currentStep = 0
      const counter = setInterval(() => {
        currentStep++
        const progress = currentStep / steps
        const easeOutQuart = 1 - Math.pow(1 - progress, 4)

        setAnimatedStats({
          countries: Math.floor(targetStats.countries * easeOutQuart),
          visas: Math.floor(targetStats.visas * easeOutQuart),
          customers: Math.floor(targetStats.customers * easeOutQuart),
          support: Math.floor(targetStats.support * easeOutQuart)
        })

        if (currentStep >= steps) {
          clearInterval(counter)
          setAnimatedStats(targetStats)
        }
      }, interval)

      return () => clearInterval(counter)
    }, 500)

    return () => clearTimeout(timer)
  }, [])

  const teamMembers = [
    {
      name: "Rajesh Kumar",
      role: "CEO & Founder",
      image: "👨‍💼",
      description: "Visionary leader with 15+ years in travel and immigration industry"
    },
    {
      name: "Priya Sharma",
      role: "CTO",
      image: "👩‍💻",
      description: "Tech expert specializing in AI and automation solutions"
    },
    {
      name: "Amit Patel",
      role: "Head of Operations",
      image: "👨‍✈️",
      description: "Operational excellence with 10+ years in visa processing"
    },
    {
      name: "Neha Gupta",
      role: "Customer Success Lead",
      image: "👩‍💼",
      description: "Passionate about delivering exceptional customer experiences"
    }
  ]

  const values = [
    {
      icon: Heart,
      title: "Customer First",
      description: "We put our customers at the heart of everything we do, ensuring their success is our success.",
      color: "from-red-500 to-pink-500"
    },
    {
      icon: Shield,
      title: "Trust & Security",
      description: "Your data and documents are protected with bank-level security and encryption.",
      color: "from-blue-500 to-indigo-500"
    },
    {
      icon: Zap,
      title: "Speed & Efficiency",
      description: "Lightning-fast processing times without compromising on quality or accuracy.",
      color: "from-yellow-500 to-orange-500"
    },
    {
      icon: Globe,
      title: "Global Reach",
      description: "Serving customers worldwide with local expertise and understanding.",
      color: "from-green-500 to-teal-500"
    }
  ]

  const timeline = [
    {
      year: "2019",
      title: "Founded",
      description: "Atlys was born with a mission to simplify visa applications"
    },
    {
      year: "2020",
      title: "First 10K Customers",
      description: "Reached our first major milestone serving 10,000 happy customers"
    },
    {
      year: "2021",
      title: "AI Integration",
      description: "Launched AI-powered document processing and verification"
    },
    {
      year: "2022",
      title: "Global Expansion",
      description: "Expanded to 50+ countries with 500K+ visa applications processed"
    },
    {
      year: "2023",
      title: "Industry Recognition",
      description: "Awarded 'Most Innovative Visa Platform' by Global Travel Awards"
    },
    {
      year: "2024",
      title: "5 Year Milestone",
      description: "Celebrating 5 years of excellence with 1M+ successful applications"
    }
  ]

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
      {/* Hero Section */}
      <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-indigo-200 to-pink-200 rounded-full filter blur-3xl opacity-20 animate-pulse animation-delay-2000"></div>
        </div>

        <div className="relative max-w-7xl mx-auto z-10">
          <div className="text-center mb-16">
            <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6 animate-fade-in-up">
              About <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Atlys</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed animate-fade-in-up animation-delay-200">
              Revolutionizing visa applications with cutting-edge technology and exceptional customer service.
              We make international travel accessible, fast, and hassle-free for everyone.
            </p>
          </div>

          {/* Stats Section */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-16">
            {[
              { value: `${animatedStats.countries}+`, label: "Countries Covered", icon: Globe },
              { value: `${animatedStats.visas}L+`, label: "Visas Processed", icon: Users },
              { value: `${animatedStats.customers}M+`, label: "Happy Customers", icon: Heart },
              { value: `${animatedStats.support}/7`, label: "Customer Support", icon: Shield }
            ].map((stat, index) => (
              <div
                key={index}
                className="bg-white/80 backdrop-blur-md rounded-2xl p-6 text-center border border-white/30 shadow-xl animate-fade-in-up"
                style={{ animationDelay: `${index * 100 + 300}ms` }}
              >
                <stat.icon className="w-8 h-8 text-blue-600 mx-auto mb-4" />
                <div className="text-3xl font-bold text-gray-900 mb-2">{stat.value}</div>
                <div className="text-sm text-gray-600">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="space-y-6">
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-2xl p-8">
                <Target className="w-12 h-12 text-blue-600 mb-4" />
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Mission</h2>
                <p className="text-gray-600 leading-relaxed">
                  To democratize international travel by making visa applications simple, transparent, and accessible to everyone.
                  We leverage technology to eliminate bureaucracy and reduce processing times, empowering travelers to explore the world without barriers.
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div className="bg-gradient-to-r from-purple-50 to-pink-50 rounded-2xl p-8">
                <TrendingUp className="w-12 h-12 text-purple-600 mb-4" />
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Vision</h2>
                <p className="text-gray-600 leading-relaxed">
                  To become the world's most trusted visa application platform, connecting travelers with their destinations seamlessly.
                  We envision a future where international travel is as simple as domestic travel, powered by intelligent automation and human expertise.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Core Values</h2>
            <p className="text-xl text-gray-600">The principles that guide everything we do</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {values.map((value, index) => (
              <div
                key={index}
                className="bg-white/90 backdrop-blur-md rounded-2xl p-8 border border-white/30 shadow-xl hover:shadow-2xl transition-all duration-300 group"
              >
                <div className={`w-16 h-16 rounded-full bg-gradient-to-r ${value.color} flex items-center justify-center mb-6 group-hover:scale-110 transition-transform duration-300`}>
                  <value.icon className="w-8 h-8 text-white" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-4">{value.title}</h3>
                <p className="text-gray-600 leading-relaxed">{value.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Team Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Meet Our Leadership</h2>
            <p className="text-xl text-gray-600">The passionate team behind Atlys</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {teamMembers.map((member, index) => (
              <div
                key={index}
                className="bg-gradient-to-br from-gray-50 to-white rounded-2xl p-8 border border-gray-200 hover:shadow-2xl transition-all duration-300 group"
              >
                <div className="text-6xl mb-6 group-hover:scale-110 transition-transform duration-300">
                  {member.image}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{member.name}</h3>
                <div className="text-blue-600 font-medium mb-4">{member.role}</div>
                <p className="text-gray-600 text-sm leading-relaxed">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Timeline */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">Our Journey</h2>
            <p className="text-xl text-gray-600">Key milestones in our growth story</p>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-1 bg-gradient-to-b from-blue-400 to-purple-400"></div>

            {timeline.map((item, index) => (
              <div
                key={index}
                className={`relative flex items-center mb-12 ${index % 2 === 0 ? 'flex-row' : 'flex-row-reverse'}`}
              >
                <div className="w-1/2"></div>
                <div className="w-8 h-8 bg-white border-4 border-blue-500 rounded-full z-10"></div>
                <div className="w-1/2 px-8">
                  <div className="bg-white/90 backdrop-blur-md rounded-2xl p-6 border border-white/30 shadow-xl">
                    <div className="text-2xl font-bold text-blue-600 mb-2">{item.year}</div>
                    <h3 className="text-xl font-bold text-gray-900 mb-2">{item.title}</h3>
                    <p className="text-gray-600">{item.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Ready to Experience the Atlys Difference?
            </h2>
            <p className="text-xl mb-8 opacity-90">
              Join millions of travelers who trust us with their visa applications
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                href="/contact"
                className="group bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold flex items-center justify-center hover:bg-gray-100 transition-colors duration-300"
              >
                Get Started Today
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
              </Link>
              <Link
                href="/blog"
                className="group bg-transparent border-2 border-white text-white px-8 py-4 rounded-xl font-semibold flex items-center justify-center hover:bg-white hover:text-blue-600 transition-all duration-300"
              >
                Read Our Story
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
              </Link>
            </div>
          </div>
        </div>
      </section>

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
        .animation-delay-300 { animation-delay: 300ms; }
        .animation-delay-400 { animation-delay: 400ms; }
        .animation-delay-2000 { animation-delay: 2000ms; }
      `}</style>
      </div>
      <Footer />
    </>
  )
}