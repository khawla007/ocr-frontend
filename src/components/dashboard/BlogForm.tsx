"use client"

import React, { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import {
  Save,
  Eye,
  X,
  Plus,
  Trash2,
  Upload,
  Image as ImageIcon,
  Loader2
} from 'lucide-react'

interface BlogFormProps {
  initialData?: {
    id?: string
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
  blogId?: string
}

const categories = ['general', 'travel', 'visa', 'lifestyle', 'technology', 'business']

export default function BlogForm({ initialData, blogId }: BlogFormProps) {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [previewMode, setPreviewMode] = useState(false)
  const [tagInput, setTagInput] = useState('')
  const [keywordInput, setKeywordInput] = useState('')

  const [formData, setFormData] = useState(
    initialData || {
      title: '',
      slug: '',
      excerpt: '',
      content: '',
      featured_image: '',
      category: 'general',
      tags: [],
      status: 'draft' as const,
      is_featured: false,
      meta_title: '',
      meta_description: '',
      meta_keywords: [],
    }
  )

  // Auto-generate slug from title
  useEffect(() => {
    if (!initialData && formData.title) {
      const slug = formData.title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
      setFormData(prev => ({ ...prev, slug }))
    }
  }, [formData.title, initialData])

  const handleSubmit = async (publish = false) => {
    setLoading(true)
    try {
      const url = blogId
        ? `http://localhost:3001/api/blogs/${blogId}`
        : 'http://localhost:3001/api/blogs'

      const method = blogId ? 'PUT' : 'POST'

      const payload = {
        ...formData,
        status: publish ? 'published' : formData.status,
      }

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      if (res.ok) {
        router.push('/dashboard/blogs')
        router.refresh()
      } else {
        const error = await res.json()
        alert(error.message || 'Failed to save blog')
      }
    } catch (error) {
      console.error('Failed to save blog:', error)
      alert('Failed to save blog. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleAddTag = () => {
    if (tagInput && !formData.tags.includes(tagInput)) {
      setFormData(prev => ({ ...prev, tags: [...prev.tags, tagInput] }))
      setTagInput('')
    }
  }

  const handleRemoveTag = (tag: string) => {
    setFormData(prev => ({ ...prev, tags: prev.tags.filter(t => t !== tag) }))
  }

  const handleAddKeyword = () => {
    if (keywordInput && !formData.meta_keywords.includes(keywordInput)) {
      setFormData(prev => ({ ...prev, meta_keywords: [...prev.meta_keywords, keywordInput] }))
      setKeywordInput('')
    }
  }

  const handleRemoveKeyword = (keyword: string) => {
    setFormData(prev => ({ ...prev, meta_keywords: prev.meta_keywords.filter(k => k !== keyword) }))
  }

  if (previewMode) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">Preview</h2>
          <button
            onClick={() => setPreviewMode(false)}
            className="inline-flex items-center space-x-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
            <span>Close Preview</span>
          </button>
        </div>

        <div className="rounded-2xl bg-white p-8 shadow-lg">
          {formData.featured_image && (
            <img
              src={formData.featured_image}
              alt={formData.title}
              className="mb-6 h-64 w-full rounded-xl object-cover"
            />
          )}

          <div className="mb-4 flex items-center space-x-3">
            <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-1 text-xs font-medium text-blue-700">
              {formData.category}
            </span>
            {formData.is_featured && (
              <span className="inline-flex items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-700">
                Featured
              </span>
            )}
          </div>

          <h1 className="mb-4 text-4xl font-bold text-slate-900">{formData.title || 'Untitled'}</h1>

          {formData.excerpt && (
            <p className="mb-6 text-xl text-slate-600">{formData.excerpt}</p>
          )}

          <div className="prose prose-lg max-w-none">
            <div dangerouslySetInnerHTML={{ __html: formData.content || '<p>No content yet...</p>' }} />
          </div>

          {formData.tags.length > 0 && (
            <div className="mt-8 flex flex-wrap gap-2 border-t border-slate-200 pt-6">
              {formData.tags.map(tag => (
                <span
                  key={tag}
                  className="rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    )
  }

  return (
    <form onSubmit={(e) => { e.preventDefault(); handleSubmit(false); }} className="space-y-6">
      {/* Header actions */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => setPreviewMode(true)}
            className="inline-flex items-center space-x-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <Eye className="h-4 w-4" />
            <span>Preview</span>
          </button>
          <button
            type="button"
            onClick={() => router.push('/dashboard/blogs')}
            className="inline-flex items-center space-x-2 rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <X className="h-4 w-4" />
            <span>Cancel</span>
          </button>
        </div>

        <div className="flex items-center space-x-3">
          <button
            type="button"
            onClick={() => handleSubmit(false)}
            disabled={loading}
            className="inline-flex items-center space-x-2 rounded-xl border border-slate-300 px-6 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            onClick={() => handleSubmit(true)}
            disabled={loading}
            className="inline-flex items-center space-x-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-2.5 text-sm font-medium text-white shadow-lg shadow-purple-500/30 hover:shadow-xl hover:shadow-purple-600/40 disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            <span>Publish</span>
          </button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Main content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Title */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
              placeholder="Enter blog title..."
              className="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-lg font-medium text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
            />
          </div>

          {/* Slug */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Slug <span className="text-red-500">*</span>
            </label>
            <div className="flex items-center rounded-xl bg-slate-100 px-4">
              <span className="text-slate-500">/blog/</span>
              <input
                type="text"
                required
                value={formData.slug}
                onChange={(e) => setFormData(prev => ({ ...prev, slug: e.target.value }))}
                placeholder="blog-post-slug"
                pattern="^[a-z0-9-]+$"
                className="flex-1 border-0 bg-transparent py-3 pl-2 text-slate-900 placeholder-slate-500 focus:ring-0"
              />
            </div>
            <p className="mt-2 text-xs text-slate-500">
              The slug is the URL-friendly version of the title. Only lowercase letters, numbers, and hyphens are allowed.
            </p>
          </div>

          {/* Excerpt */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Excerpt
            </label>
            <textarea
              value={formData.excerpt}
              onChange={(e) => setFormData(prev => ({ ...prev, excerpt: e.target.value }))}
              placeholder="Brief summary of the blog post..."
              rows={3}
              className="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
            />
            <p className="mt-2 text-xs text-slate-500">
              A short summary that will appear in blog cards and search results.
            </p>
          </div>

          {/* Content */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Content <span className="text-red-500">*</span>
            </label>
            <textarea
              required
              value={formData.content}
              onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
              placeholder="Write your blog content here... (HTML supported)"
              rows={20}
              className="w-full rounded-xl border-0 bg-slate-100 px-4 py-3 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500 font-mono"
            />
            <p className="mt-2 text-xs text-slate-500">
              You can use HTML tags for formatting. For a rich text editor, consider integrating a library like TipTap or Quill.
            </p>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Status */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Publish Status</h3>
            <select
              value={formData.status}
              onChange={(e) => setFormData(prev => ({ ...prev, status: e.target.value as any }))}
              className="w-full rounded-xl border-0 bg-slate-100 px-4 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-inset focus:ring-purple-500"
            >
              <option value="draft">Draft</option>
              <option value="published">Published</option>
              <option value="archived">Archived</option>
            </select>
          </div>

          {/* Category */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Category</h3>
            <select
              value={formData.category}
              onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value }))}
              className="w-full rounded-xl border-0 bg-slate-100 px-4 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-inset focus:ring-purple-500"
            >
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
              ))}
            </select>
          </div>

          {/* Featured */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <label className="flex cursor-pointer items-start space-x-3">
              <input
                type="checkbox"
                checked={formData.is_featured}
                onChange={(e) => setFormData(prev => ({ ...prev, is_featured: e.target.checked }))}
                className="mt-1 h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
              />
              <div>
                <p className="text-sm font-medium text-slate-900">Featured Post</p>
                <p className="text-xs text-slate-500">Featured posts appear prominently on the blog page.</p>
              </div>
            </label>
          </div>

          {/* Featured Image */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Featured Image</h3>
            <div className="space-y-3">
              {formData.featured_image && (
                <div className="relative aspect-video overflow-hidden rounded-xl">
                  <img
                    src={formData.featured_image}
                    alt="Featured"
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, featured_image: '' }))}
                    className="absolute right-2 top-2 rounded-lg bg-red-600 p-2 text-white hover:bg-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              )}
              <div>
                <label className="flex cursor-pointer items-center justify-center rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 hover:border-purple-500 hover:bg-purple-50 transition-colors">
                  <div className="text-center">
                    <ImageIcon className="mx-auto h-8 w-8 text-slate-400" />
                    <p className="mt-2 text-sm text-slate-600">Click to upload image</p>
                    <p className="text-xs text-slate-500">PNG, JPG up to 5MB</p>
                  </div>
                  <input
                    type="url"
                    value={formData.featured_image}
                    onChange={(e) => setFormData(prev => ({ ...prev, featured_image: e.target.value }))}
                    placeholder="Or paste image URL..."
                    className="hidden"
                  />
                </label>
                <input
                  type="url"
                  value={formData.featured_image}
                  onChange={(e) => setFormData(prev => ({ ...prev, featured_image: e.target.value }))}
                  placeholder="Or paste image URL..."
                  className="mt-2 w-full rounded-xl border-0 bg-slate-100 px-4 py-2 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
                />
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">Tags</h3>
            <div className="mb-3 flex space-x-2">
              <input
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                placeholder="Add a tag..."
                className="flex-1 rounded-xl border-0 bg-slate-100 px-4 py-2 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
              />
              <button
                type="button"
                onClick={handleAddTag}
                className="rounded-xl bg-purple-600 p-2 text-white hover:bg-purple-700"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.tags.map(tag => (
                <span
                  key={tag}
                  className="inline-flex items-center space-x-1 rounded-full bg-purple-100 px-3 py-1 text-xs font-medium text-purple-700"
                >
                  <span>{tag}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveTag(tag)}
                    className="hover:text-purple-900"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          </div>

          {/* SEO */}
          <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
            <h3 className="mb-4 text-sm font-semibold text-slate-900">SEO Settings</h3>
            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-700">Meta Title</label>
                <input
                  type="text"
                  value={formData.meta_title}
                  onChange={(e) => setFormData(prev => ({ ...prev, meta_title: e.target.value }))}
                  placeholder="Custom meta title..."
                  className="w-full rounded-xl border-0 bg-slate-100 px-4 py-2 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-700">Meta Description</label>
                <textarea
                  value={formData.meta_description}
                  onChange={(e) => setFormData(prev => ({ ...prev, meta_description: e.target.value }))}
                  placeholder="Custom meta description..."
                  rows={2}
                  className="w-full rounded-xl border-0 bg-slate-100 px-4 py-2 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
                />
              </div>
              <div>
                <label className="mb-2 block text-xs font-medium text-slate-700">Meta Keywords</label>
                <div className="mb-2 flex space-x-2">
                  <input
                    type="text"
                    value={keywordInput}
                    onChange={(e) => setKeywordInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddKeyword())}
                    placeholder="Add keyword..."
                    className="flex-1 rounded-xl border-0 bg-slate-100 px-3 py-1.5 text-xs text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
                  />
                  <button
                    type="button"
                    onClick={handleAddKeyword}
                    className="rounded-lg bg-purple-600 p-1.5 text-white hover:bg-purple-700"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {formData.meta_keywords.map(keyword => (
                    <span
                      key={keyword}
                      className="inline-flex items-center space-x-1 rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-700"
                    >
                      <span>{keyword}</span>
                      <button
                        type="button"
                        onClick={() => handleRemoveKeyword(keyword)}
                        className="hover:text-slate-900"
                      >
                        <X className="h-2.5 w-2.5" />
                      </button>
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </form>
  )
}
