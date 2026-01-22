'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  Calendar,
  Clock,
  User,
  ArrowRight,
  ArrowLeft,
  Heart,
  MessageCircle,
  Share2,
  Bookmark,
  Loader2,
  Eye
} from 'lucide-react'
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
  author?: {
    name: string
    avatar?: string
  }
}

interface RelatedBlog {
  id: string
  title: string
  slug: string
  excerpt: string
  category: string
  featured_image: string | null
  view_count: number
  created_at: string
}

const categoryColors: Record<string, string> = {
  general: 'from-gray-500 to-gray-600',
  travel: 'from-blue-500 to-blue-600',
  visa: 'from-purple-500 to-purple-600',
  lifestyle: 'from-pink-500 to-pink-600',
  technology: 'from-cyan-500 to-cyan-600',
  business: 'from-emerald-500 to-emerald-600',
}

export default function BlogPostPage() {
  const params = useParams()
  const router = useRouter()
  const slug = params.slug as string

  const [blog, setBlog] = useState<Blog | null>(null)
  const [relatedBlogs, setRelatedBlogs] = useState<RelatedBlog[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [liked, setLiked] = useState(false)
  const [bookmarked, setBookmarked] = useState(false)

  useEffect(() => {
    if (slug) {
      fetchBlog()
    }
  }, [slug])

  const fetchBlog = async () => {
    try {
      setLoading(true)

      // Fetch the blog post by slug
      const blogRes = await fetch(`http://localhost:3001/api/blogs/by-slug/${slug}`)

      if (blogRes.ok) {
        const data = await blogRes.json()
        const blogData = data.data?.blog || data.blog
        setBlog(blogData)

        // Fetch related blogs (same category, excluding current)
        const relatedRes = await fetch(`http://localhost:3001/api/blogs?status=published&category=${blogData.category}&limit=3`)
        if (relatedRes.ok) {
          const relatedData = await relatedRes.json()
          setRelatedBlogs((relatedData.data?.items || relatedData.data || []).filter((b: Blog) => b.id !== blogData.id))
        }
      } else {
        if (blogRes.status === 404) {
          setError('Blog post not found')
        } else {
          const errorData = await blogRes.json().catch(() => ({}))
          setError(errorData.error?.message || 'Failed to load blog post')
        }
      }
    } catch (err) {
      console.error('Failed to fetch blog:', err)
      setError('Failed to connect to the blog service.')
    } finally {
      setLoading(false)
    }
  }

  const toggleLike = () => {
    setLiked(prev => !prev)
  }

  const toggleBookmark = () => {
    setBookmarked(prev => !prev)
  }

  const shareBlog = async () => {
    if (navigator.share && blog) {
      try {
        await navigator.share({
          title: blog.title,
          text: blog.excerpt,
          url: window.location.href,
        })
      } catch (err) {
        console.log('Share canceled')
      }
    } else {
      // Fallback: copy to clipboard
      navigator.clipboard.writeText(window.location.href)
      alert('Link copied to clipboard!')
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  const getReadTime = (content: string) => {
    const wordsPerMinute = 200
    const words = content.split(/\s+/).length
    const minutes = Math.ceil(words / wordsPerMinute)
    return `${minutes} min read`
  }

  if (loading) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading article...</p>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  if (error || !blog) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center px-4">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Share2 className="w-8 h-8 text-red-600" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              {error || 'Blog Post Not Found'}
            </h2>
            <p className="text-gray-600 mb-6">
              The article you're looking for doesn't exist or has been removed.
            </p>
            <Link
              href="/blog"
              className="inline-block bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-3 rounded-lg font-medium hover:shadow-lg transition-all"
            >
              Back to Blog
            </Link>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  const categoryColor = categoryColors[blog.category] || categoryColors.general

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100">
        {/* Back Button */}
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
          <Link
            href="/blog"
            className="inline-flex items-center text-gray-600 hover:text-gray-900 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Blog
          </Link>
        </div>

        {/* Article Header */}
        <article className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Category Badge */}
          <div className="flex items-center justify-between mb-6">
            <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium text-white bg-gradient-to-r ${categoryColor}`}>
              {blog.category.charAt(0).toUpperCase() + blog.category.slice(1)}
            </span>
            <div className="flex items-center space-x-2 text-sm text-gray-500">
              <Clock className="w-4 h-4" />
              <span>{getReadTime(blog.content)}</span>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
            {blog.title}
          </h1>

          {/* Excerpt */}
          <p className="text-xl text-gray-600 mb-8 leading-relaxed">
            {blog.excerpt}
          </p>

          {/* Featured Image */}
          {blog.featured_image && (
            <div className="relative h-64 md:h-96 rounded-2xl overflow-hidden mb-8 shadow-2xl">
              <img
                src={blog.featured_image}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Meta Information */}
          <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-gray-200 mb-8">
            <div className="flex items-center space-x-4 text-sm text-gray-600">
              <div className="flex items-center">
                <Calendar className="w-4 h-4 mr-2" />
                {formatDate(blog.published_at || blog.created_at)}
              </div>
              <div className="flex items-center">
                <Eye className="w-4 h-4 mr-2" />
                {blog.view_count.toLocaleString()} views
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={toggleLike}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  liked
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Heart className={`w-4 h-4 ${liked ? 'fill-current' : ''}`} />
                <span>{blog.like_count + (liked ? 1 : 0)}</span>
              </button>

              <button
                onClick={toggleBookmark}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  bookmarked
                    ? 'bg-blue-100 text-blue-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                <Bookmark className={`w-4 h-4 ${bookmarked ? 'fill-current' : ''}`} />
                <span>{bookmarked ? 'Saved' : 'Save'}</span>
              </button>

              <button
                onClick={shareBlog}
                className="flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all"
              >
                <Share2 className="w-4 h-4" />
                <span>Share</span>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="prose prose-lg max-w-none mb-12">
            <div
              dangerouslySetInnerHTML={{
                __html: blog.content.replace(/\n/g, '<br />')
              }}
            />
          </div>

          {/* Tags */}
          {blog.tags && blog.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-8 border-t border-gray-200">
              {blog.tags.map(tag => (
                <span
                  key={tag}
                  className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </article>

        {/* Related Articles */}
        {relatedBlogs.length > 0 && (
          <section className="bg-white py-16">
            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
              <h2 className="text-3xl font-bold text-gray-900 mb-8">Related Articles</h2>

              <div className="grid md:grid-cols-3 gap-8">
                {relatedBlogs.map((relatedBlog) => (
                  <Link
                    key={relatedBlog.id}
                    href={`/blog/${relatedBlog.slug}`}
                    className="group"
                  >
                    <div className="bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300">
                      {relatedBlog.featured_image ? (
                        <div className="relative h-40">
                          <img
                            src={relatedBlog.featured_image}
                            alt={relatedBlog.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className={`relative h-40 bg-gradient-to-br ${categoryColors[relatedBlog.category] || categoryColors.general} flex items-center justify-center`}>
                          <span className="text-4xl text-white/80">{relatedBlog.category.charAt(0).toUpperCase()}</span>
                        </div>
                      )}

                      <div className="p-6">
                        <span className="text-xs font-medium text-blue-600 bg-blue-50 px-2 py-1 rounded-full">
                          {relatedBlog.category.charAt(0).toUpperCase() + relatedBlog.category.slice(1)}
                        </span>

                        <h3 className="mt-3 text-lg font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                          {relatedBlog.title}
                        </h3>

                        <p className="mt-2 text-sm text-gray-600 line-clamp-2">
                          {relatedBlog.excerpt}
                        </p>

                        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
                          <span>{formatDate(relatedBlog.created_at)}</span>
                          <span>{relatedBlog.view_count} views</span>
                        </div>
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}

        {/* Newsletter CTA */}
        <section className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 rounded-3xl p-12 text-center text-white">
              <h2 className="text-3xl font-bold mb-4">Enjoyed this article?</h2>
              <p className="text-xl mb-8 opacity-90">
                Subscribe to get the latest travel tips and visa guides delivered to your inbox.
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
            </div>
          </div>
        </section>
      </div>
      <Footer />
    </>
  )
}
