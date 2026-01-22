"use client"

import React from 'react'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import BlogForm from '@/components/dashboard/BlogForm'
import { Plus } from 'lucide-react'

export default function NewBlogPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center space-x-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/30">
            <Plus className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Create New Blog Post</h1>
            <p className="text-sm text-slate-600">Write and publish your blog content</p>
          </div>
        </div>

        {/* Blog Form */}
        <BlogForm />
      </div>
    </DashboardLayout>
  )
}
