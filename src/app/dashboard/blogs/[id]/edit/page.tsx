"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import BlogForm from '@/components/dashboard/BlogForm'
import { Pencil, Loader2 } from 'lucide-react'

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
  is_featured: boolean
  meta_title: string | null
  meta_description: string | null
  meta_keywords: string[]
}

export default function EditBlogPage({ params }: { params: Promise<{ id: string }> }) {
  const router = useRouter()
  const [blog, setBlog] = useState<Blog | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchBlog = async () => {
      try {
        const { id } = await params
        const res = await fetch(`http://localhost:3001/api/blogs/${id}`)

        if (res.ok) {
          const data = await res.json()
          setBlog(data.blog)
        } else {
          setError('Failed to load blog post')
        }
      } catch (err) {
        console.error('Failed to fetch blog:', err)
        setError('Failed to load blog post')
      } finally {
        setLoading(false)
      }
    }

    fetchBlog()
  }, [params])

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex h-96 items-center justify-center">
          <div className="text-center">
            <Loader2 className="mx-auto h-8 w-8 animate-spin text-purple-600" />
            <p className="mt-4 text-sm text-slate-600">Loading blog post...</p>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  if (error || !blog) {
    return (
      <DashboardLayout>
        <div className="flex h-96 items-center justify-center">
          <div className="text-center">
            <p className="text-lg font-medium text-slate-900">{error || 'Blog post not found'}</p>
            <button
              onClick={() => router.push('/dashboard/blogs')}
              className="mt-4 rounded-xl bg-purple-600 px-6 py-2 text-sm font-medium text-white hover:bg-purple-700"
            >
              Back to Blogs
            </button>
          </div>
        </div>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-lg shadow-blue-500/30">
            <Pencil className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Edit Blog Post</h1>
            <p className="text-sm text-slate-600">Update your blog content</p>
          </div>
        </div>

        {/* Blog Form */}
        <BlogForm
          blogId={blog.id}
          initialData={{
            id: blog.id,
            title: blog.title,
            slug: blog.slug,
            excerpt: blog.excerpt || '',
            content: blog.content,
            featured_image: blog.featured_image,
            category: blog.category,
            tags: blog.tags || [],
            status: blog.status,
            is_featured: blog.is_featured || false,
            meta_title: blog.meta_title || '',
            meta_description: blog.meta_description || '',
            meta_keywords: blog.meta_keywords || [],
          }}
        />
      </div>
    </DashboardLayout>
  )
}
