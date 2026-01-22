'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Calendar, Clock, User, ArrowRight, Search, BookOpen, TrendingUp, Star, Heart, MessageCircle, Share2, Zap, Award, Globe, Loader2 } from 'lucide-react'
import Header from '@/components/atlys/Header'
import Footer from '@/components/atlys/Footer'

interface Blog {
  id: string
  title: string
  slug: string
  excerpt: string
  content: string
  featured_image: string | null
  category: string
  tags: string[]
  status: 'draft' | 'published' | 'archived'
  published_at: string | null
  view_count: number
  like_count: number
  comment_count: number
  is_featured: boolean
  created_at: string
  updated_at: string
}

const categoryIcons: Record<string, any> = {
  general: BookOpen,
  travel: Globe,
  visa: Star,
  lifestyle: Award,
  technology: Zap,
  business: TrendingUp,
}

const categoryLabels: Record<string, string> = {
  general: 'General',
  travel: 'Travel',
  visa: 'Visa',
  lifestyle: 'Lifestyle',
  technology: 'Technology',
  business: 'Business',
}

export default function BlogPage() {
  const router = useRouter()
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set())

  useEffect(() => {
    fetchBlogs()
  }, [])

  const fetchBlogs = async () => {
    try {
      setLoading(true)
      const res = await fetch('http://localhost:3001/api/blogs?status=published')

      if (res.ok) {
        const data = await res.json()
        setBlogs(data.data?.items || data.data || [])
      } else {
        const errorData = await res.json().catch(() => ({}))
        setError(errorData.error?.message || 'Failed to fetch blogs')
      }
    } catch (err) {
      console.error('Failed to fetch blogs:', err)
      setError('Failed to connect to blog service. Please make sure the backend is running and the database schema is applied.')
    } finally {
      setLoading(false)
    }
  }

  const categories = [
    { key: 'all', label: 'All Articles', icon: BookOpen },
    { key: 'travel', label: 'Travel', icon: Globe },
    { key: 'visa', label: 'Visa', icon: Star },
    { key: 'lifestyle', label: 'Lifestyle', icon: Award },
    { key: 'technology', label: 'Technology', icon: Zap },
    { key: 'business', label: 'Business', icon: TrendingUp },
  ]

  const filteredPosts = blogs.filter(blog => {
    const matchesCategory = selectedCategory === 'all' || blog.category === selectedCategory
    const matchesSearch =
      searchTerm === '' ||
      blog.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      blog.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
    return matchesCategory && matchesSearch
  })

  const toggleLike = async (blogId: string) => {
    // In a real app, this would call an API to like/unlike
    setLikedPosts(prev => {
      const newSet = new Set(prev)
      if (newSet.has(blogId)) {
        newSet.delete(blogId)
      } else {
        newSet.add(blogId)
      }
      return newSet
    })
  }

  const featuredPosts = filteredPosts.filter(blog => blog.is_featured)
  const regularPosts = filteredPosts.filter(blog => !blog.is_featured)

  const getReadTime = (content: string) => {
    const wordsPerMinute = 200
    const words = content.split(/\s+/).length
    const minutes = Math.ceil(words / wordsPerMinute)
    return `${minutes} min read`
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getCategoryIcon = (category: string) => {
    return categoryIcons[category] || BookOpen
  }

  const getCategoryLabel = (category: string) => {
    return categoryLabels[category] || category.charAt(0).toUpperCase() + category.slice(1)
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading blogs...</p>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  if (error) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Share2 className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Unable to Load Blogs</h2>
            <p className="text-gray-600 mb-6">{error}</p>
            <div className="bg-blue-50 rounded-xl p-4 text-left mb-6">
              <p className="text-sm font-medium text-blue-900 mb-2">To fix this issue:</p>
              <ol className="text-sm text-blue-800 space-y-1 list-decimal list-inside">
                <li>Go to your <a href="https://supabase.com/dashboard/project/erofalybqrfetbxpmqwt/sql/new" target="_blank" rel="noopener noreferrer" className="underline hover:text-blue-600">Supabase Dashboard SQL Editor</a></li>
                <li>Copy the schema from <code className="bg-blue-100 px-1 rounded">backend/supabase-blog-schema.sql</code></li>
                <li>Paste and run the SQL to create the blog tables</li>
                <li>Refresh this page</li>
              </ol>
            </div>
            <button
              onClick={fetchBlogs}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all"
            >
              Try Again
            </button>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        {/* Hero Section */}
        <section className="relative py-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
          <div className="absolute inset-0">
            <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-200 to-purple-200 rounded-full filter blur-3xl opacity-20 animate-pulse"></div>
            <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-indigo-200 to-pink-200 rounded-full filter blur-3xl opacity-20 animate-pulse" style={{animationDelay: '2s'}}></div>
          </div>

          <div className="relative max-w-7xl mx-auto z-10">
            <div className="text-center mb-16">
              <h1 className="text-5xl md:text-6xl font-bold text-gray-900 mb-6">
                Atlys <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">Blog</span>
              </h1>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
                Expert insights, visa tips, and travel guides to make your international journey smooth and successful.
              </p>
            </div>

            {/* Search Bar */}
            <div className="max-w-2xl mx-auto">
              <div className="relative">
                <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl blur opacity-75 animate-tilt"></div>
                <div className="relative flex items-center bg-white/95 backdrop-blur-md rounded-2xl shadow-xl overflow-hidden">
                  <Search className="w-6 h-6 text-gray-400 ml-6" />
                  <input
                    type="text"
                    placeholder="Search articles..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="flex-1 py-4 px-4 bg-transparent focus:outline-none text-gray-900 placeholder-gray-500"
                  />
                  <button className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 m-2 rounded-lg font-medium hover:shadow-lg transition-all duration-300">
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Category Filter */}
        <section className="py-8 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <button
                    key={category.key}
                    onClick={() => setSelectedCategory(category.key)}
                    className={`group relative px-6 py-3 rounded-full text-sm font-medium transform transition-all duration-300 hover:scale-105 ${
                      selectedCategory === category.key
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white shadow-xl'
                        : 'bg-white/80 backdrop-blur-sm text-gray-700 border border-gray-200 hover:bg-white hover:shadow-lg'
                    }`}
                  >
                    <span className="relative z-10 flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      {category.label}
                    </span>
                  </button>
                )
              })}
            </div>
          </div>
        </section>

        {/* Featured Articles */}
        {featuredPosts.length > 0 && (
          <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white">
            <div className="max-w-7xl mx-auto">
              <div className="text-center mb-12">
                <h2 className="text-3xl font-bold text-gray-900 mb-4">Featured Articles</h2>
                <p className="text-xl text-gray-600">Hand-picked stories you don't want to miss</p>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                {featuredPosts.map((blog) => {
                  const CategoryIcon = getCategoryIcon(blog.category)
                  return (
                    <article
                      key={blog.id}
                      onClick={() => router.push(`/blog/${blog.slug}`)}
                      className="cursor-pointer bg-gradient-to-br from-gray-50 to-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden hover:shadow-2xl transition-all duration-300 group"
                    >
                      {blog.featured_image ? (
                        <div className="relative h-48">
                          <img
                            src={blog.featured_image}
                            alt={blog.title}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                            Featured
                          </div>
                        </div>
                      ) : (
                        <div className="relative h-48 bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center">
                          <CategoryIcon className="w-20 h-20 text-white/80" />
                          <div className="absolute top-4 right-4 bg-red-500 text-white px-3 py-1 rounded-full text-xs font-bold">
                            Featured
                          </div>
                        </div>
                      )}

                      <div className="p-8">
                        <div className="flex items-center justify-between mb-4">
                          <span className="text-sm font-medium text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                            {getCategoryLabel(blog.category)}
                          </span>
                          <div className="flex items-center text-gray-500 text-sm">
                            <Clock className="w-4 h-4 mr-1" />
                            {getReadTime(blog.content)}
                          </div>
                        </div>

                        <h3 className="text-2xl font-bold text-gray-900 mb-4 group-hover:text-blue-600 transition-colors duration-300">
                          {blog.title}
                        </h3>

                        <p className="text-gray-600 mb-6 leading-relaxed">{blog.excerpt}</p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="w-4 h-4 mr-1" />
                            {formatDate(blog.published_at || blog.created_at)}
                          </div>

                          <div className="flex items-center space-x-3">
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleLike(blog.id); }}
                              className={`flex items-center space-x-1 text-sm transition-colors duration-300 ${
                                likedPosts.has(blog.id) ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                              }`}
                            >
                              <Heart className={`w-5 h-5 ${likedPosts.has(blog.id) ? 'fill-current' : ''}`} />
                              <span>{blog.like_count}</span>
                            </button>

                            <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-600 transition-colors duration-300">
                              <MessageCircle className="w-5 h-5" />
                              <span>{blog.comment_count}</span>
                            </button>

                            <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-600 transition-colors duration-300">
                              <Globe className="w-5 h-5" />
                              <span>{blog.view_count}</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        )}

        {/* Regular Articles */}
        <section className="py-20 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Latest Articles</h2>
              <p className="text-xl text-gray-600">Stay updated with the latest visa and travel insights</p>
            </div>

            {regularPosts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-gray-600">No articles found. Try adjusting your filters.</p>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                {regularPosts.map((blog) => {
                  const CategoryIcon = getCategoryIcon(blog.category)
                  return (
                    <article
                      key={blog.id}
                      onClick={() => router.push(`/blog/${blog.slug}`)}
                      className="cursor-pointer bg-white/90 backdrop-blur-md rounded-2xl shadow-xl border border-white/30 overflow-hidden hover:shadow-2xl transition-all duration-300 group"
                    >
                      {blog.featured_image ? (
                        <div className="relative h-40">
                          <img
                            src={blog.featured_image}
                            alt={blog.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="relative h-40 bg-gradient-to-br from-gray-200 to-gray-300 flex items-center justify-center">
                          <CategoryIcon className="w-16 h-16 text-gray-400" />
                        </div>
                      )}

                      <div className="p-6">
                        <div className="flex items-center justify-between mb-3">
                          <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                            {getCategoryLabel(blog.category)}
                          </span>
                          <div className="flex items-center text-gray-500 text-xs">
                            <Clock className="w-3 h-3 mr-1" />
                            {getReadTime(blog.content)}
                          </div>
                        </div>

                        <h3 className="text-lg font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors duration-300 line-clamp-2">
                          {blog.title}
                        </h3>

                        <p className="text-gray-600 text-sm mb-4 line-clamp-3">{blog.excerpt}</p>

                        <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                          <div className="flex items-center">
                            <Calendar className="w-3 h-3 mr-1" />
                            {formatDate(blog.published_at || blog.created_at)}
                          </div>
                          <div className="flex items-center">
                            <Globe className="w-3 h-3 mr-1" />
                            {blog.view_count.toLocaleString()} views
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                          <div className="flex items-center space-x-3">
                            <button
                              onClick={(e) => { e.stopPropagation(); toggleLike(blog.id); }}
                              className={`flex items-center space-x-1 text-sm transition-colors duration-300 ${
                                likedPosts.has(blog.id) ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                              }`}
                            >
                              <Heart className={`w-4 h-4 ${likedPosts.has(blog.id) ? 'fill-current' : ''}`} />
                              <span>{blog.like_count}</span>
                            </button>

                            <button className="flex items-center space-x-1 text-sm text-gray-500 hover:text-blue-600 transition-colors duration-300">
                              <MessageCircle className="w-4 h-4" />
                              <span>{blog.comment_count}</span>
                            </button>
                          </div>

                          <span className="text-blue-600 font-medium text-sm flex items-center group">
                            Read More
                            <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform duration-300" />
                          </span>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            )}

            {/* Load More Button */}
            <div className="text-center mt-12">
              <button className="group bg-gradient-to-r from-blue-600 to-purple-600 text-white px-8 py-4 rounded-xl font-semibold flex items-center mx-auto hover:shadow-xl transform hover:scale-105 transition-all duration-300">
                Load More Articles
                <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-2 transition-transform duration-300" />
              </button>
            </div>
          </div>
        </section>

        {/* Newsletter Section */}
        <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white">
          <div className="max-w-4xl mx-auto">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
              <BookOpen className="w-16 h-16 mx-auto mb-6" />
              <h2 className="text-3xl font-bold mb-4">Stay Updated with Travel Insights</h2>
              <p className="text-xl mb-8 opacity-90">
                Get the latest visa tips, destination guides, and exclusive offers delivered to your inbox
              </p>
              <div className="max-w-md mx-auto">
                <div className="flex flex-col sm:flex-row gap-4">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex-1 px-6 py-3 rounded-lg text-gray-900 focus:outline-none focus:ring-4 focus:ring-white/30"
                  />
                  <button className="bg-white text-blue-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors duration-300">
                    Subscribe
                  </button>
                </div>
              </div>
              <p className="text-sm mt-4 opacity-75">
                Join 50,000+ travelers. Unsubscribe anytime.
              </p>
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

          @keyframes tilt {
            0%, 50%, 100% { transform: rotate(0deg); }
            25% { transform: rotate(0.5deg); }
            75% { transform: rotate(-0.5deg); }
          }

          .animate-tilt {
            animation: tilt 10s ease-in-out infinite;
          }

          .line-clamp-2 {
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }

          .line-clamp-3 {
            display: -webkit-box;
            -webkit-line-clamp: 3;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }
        `}</style>
      </div>
      <Footer />
    </>
  )
}
