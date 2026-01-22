"use client"

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Pencil,
  Trash2,
  Eye,
  Calendar,
  User,
  CheckCircle2,
  XCircle,
  Archive
} from 'lucide-react'

interface Blog {
  id: string
  title: string
  slug: string
  excerpt: string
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

const categories = ['general', 'travel', 'visa', 'lifestyle', 'technology', 'business']
const statuses = ['draft', 'published', 'archived']

export default function BlogsDashboardPage() {
  const router = useRouter()
  const [blogs, setBlogs] = useState<Blog[]>([])
  const [filteredBlogs, setFilteredBlogs] = useState<Blog[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('')
  const [selectedStatus, setSelectedStatus] = useState('')
  const [selectedBlogs, setSelectedBlogs] = useState<Set<string>>(new Set())
  const [showDeleteModal, setShowDeleteModal] = useState(false)

  useEffect(() => {
    fetchBlogs()
  }, [])

  useEffect(() => {
    let filtered = blogs

    if (searchQuery) {
      filtered = filtered.filter(blog =>
        blog.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.excerpt?.toLowerCase().includes(searchQuery.toLowerCase())
      )
    }

    if (selectedCategory) {
      filtered = filtered.filter(blog => blog.category === selectedCategory)
    }

    if (selectedStatus) {
      filtered = filtered.filter(blog => blog.status === selectedStatus)
    }

    setFilteredBlogs(filtered)
  }, [blogs, searchQuery, selectedCategory, selectedStatus])

  const fetchBlogs = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/blogs')
      if (res.ok) {
        const data = await res.json()
        const items = data.data?.items || data.data || []
        setBlogs(items)
        setFilteredBlogs(items)
      }
    } catch (error) {
      console.error('Failed to fetch blogs:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (id: string) => {
    try {
      const res = await fetch(`http://localhost:3001/api/blogs/${id}`, {
        method: 'DELETE',
      })

      if (res.ok) {
        setBlogs(blogs.filter(blog => blog.id !== id))
      }
    } catch (error) {
      console.error('Failed to delete blog:', error)
    }
  }

  const handleBulkDelete = async () => {
    try {
      const res = await fetch('http://localhost:3001/api/blogs/bulk', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          ids: Array.from(selectedBlogs),
        }),
      })

      if (res.ok) {
        setBlogs(blogs.filter(blog => !selectedBlogs.has(blog.id)))
        setSelectedBlogs(new Set())
        setShowDeleteModal(false)
      }
    } catch (error) {
      console.error('Failed to bulk delete blogs:', error)
    }
  }

  const getStatusBadge = (status: Blog['status']) => {
    const styles = {
      draft: 'bg-slate-100 text-slate-700',
      published: 'bg-green-100 text-green-700',
      archived: 'bg-amber-100 text-amber-700',
    }

    const icons = {
      draft: <Archive className="h-3 w-3" />,
      published: <CheckCircle2 className="h-3 w-3" />,
      archived: <XCircle className="h-3 w-3" />,
    }

    return (
      <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${styles[status]}`}>
        {icons[status]}
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    )
  }

  const toggleSelectBlog = (id: string) => {
    const newSelected = new Set(selectedBlogs)
    if (newSelected.has(id)) {
      newSelected.delete(id)
    } else {
      newSelected.add(id)
    }
    setSelectedBlogs(newSelected)
  }

  const toggleSelectAll = () => {
    if (selectedBlogs.size === filteredBlogs.length) {
      setSelectedBlogs(new Set())
    } else {
      setSelectedBlogs(new Set(filteredBlogs.map(blog => blog.id)))
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Blog Management</h2>
            <p className="mt-1 text-sm text-slate-600">
              Manage and publish your blog content
            </p>
          </div>
          <button
            onClick={() => router.push('/dashboard/blogs/new')}
            className="inline-flex items-center space-x-2 rounded-xl bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-purple-500/30 transition-all duration-300 hover:shadow-xl hover:shadow-purple-600/40"
          >
            <Plus className="h-5 w-5" />
            <span>New Blog Post</span>
          </button>
        </div>

        {/* Filters and search */}
        <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Search blogs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border-0 bg-slate-100 py-2.5 pl-10 pr-4 text-sm text-slate-900 placeholder-slate-500 focus:ring-2 focus:ring-inset focus:ring-purple-500"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap gap-3">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="rounded-xl border-0 bg-slate-100 px-4 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-inset focus:ring-purple-500"
              >
                <option value="">All Categories</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>{cat.charAt(0).toUpperCase() + cat.slice(1)}</option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="rounded-xl border-0 bg-slate-100 px-4 py-2.5 text-sm text-slate-900 focus:ring-2 focus:ring-inset focus:ring-purple-500"
              >
                <option value="">All Status</option>
                {statuses.map(status => (
                  <option key={status} value={status}>{status.charAt(0).toUpperCase() + status.slice(1)}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bulk actions */}
        {selectedBlogs.size > 0 && (
          <div className="flex items-center justify-between rounded-xl bg-gradient-to-r from-purple-50 to-indigo-50 px-6 py-4 ring-1 ring-purple-900/10">
            <p className="text-sm text-purple-900">
              <span className="font-semibold">{selectedBlogs.size}</span> blog(s) selected
            </p>
            <button
              onClick={() => setShowDeleteModal(true)}
              className="inline-flex items-center space-x-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-red-700"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Selected</span>
            </button>
          </div>
        )}

        {/* Blogs table */}
        <div className="overflow-hidden rounded-2xl bg-white shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-6 py-4 text-left">
                    <input
                      type="checkbox"
                      checked={selectedBlogs.size === filteredBlogs.length && filteredBlogs.length > 0}
                      onChange={toggleSelectAll}
                      className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                    />
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Title
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Category
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Status
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Views
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Date
                  </th>
                  <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-slate-600">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                      Loading blogs...
                    </td>
                  </tr>
                ) : filteredBlogs.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center text-slate-500">
                      No blogs found. Create your first blog post to get started!
                    </td>
                  </tr>
                ) : (
                  filteredBlogs.map((blog) => (
                    <tr key={blog.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4">
                        <input
                          type="checkbox"
                          checked={selectedBlogs.has(blog.id)}
                          onChange={() => toggleSelectBlog(blog.id)}
                          className="h-4 w-4 rounded border-slate-300 text-purple-600 focus:ring-purple-500"
                        />
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-start space-x-3">
                          <div className="flex-1">
                            <p className="font-medium text-slate-900">{blog.title}</p>
                            <p className="mt-1 text-sm text-slate-500">{blog.excerpt?.substring(0, 60)}...</p>
                          </div>
                          {blog.is_featured && (
                            <span className="inline-flex items-center rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
                              Featured
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="inline-flex items-center rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
                          {blog.category}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        {getStatusBadge(blog.status)}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        {blog.view_count.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-600">
                        <div className="flex items-center space-x-1">
                          <Calendar className="h-4 w-4 text-slate-400" />
                          <span>{new Date(blog.created_at).toLocaleDateString()}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end space-x-2">
                          <button
                            onClick={() => router.push(`/blog/${blog.slug}`)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                            title="View on website"
                          >
                            <Eye className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => router.push(`/dashboard/blogs/${blog.id}/edit`)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-blue-600"
                            title="Edit blog"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            onClick={() => handleDelete(blog.id)}
                            className="rounded-lg p-2 text-slate-400 hover:bg-red-50 hover:text-red-600"
                            title="Delete blog"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-between border-t border-slate-100 px-6 py-4">
            <p className="text-sm text-slate-600">
              Showing <span className="font-medium">1</span> to <span className="font-medium">{filteredBlogs.length}</span> of <span className="font-medium">{filteredBlogs.length}</span> blogs
            </p>
            <div className="flex items-center space-x-2">
              <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Previous
              </button>
              <button className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50">
                Next
              </button>
            </div>
          </div>
        </div>

        {/* Delete confirmation modal */}
        {showDeleteModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
            <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
              <h3 className="text-lg font-semibold text-slate-900">Delete Blog Posts</h3>
              <p className="mt-2 text-sm text-slate-600">
                Are you sure you want to delete {selectedBlogs.size} blog post(s)? This action cannot be undone.
              </p>
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowDeleteModal(false)}
                  className="rounded-xl border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  onClick={handleBulkDelete}
                  className="rounded-xl bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
