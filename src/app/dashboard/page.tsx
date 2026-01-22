"use client"

import React, { useEffect, useState } from 'react'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import {
  Users,
  FileText,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Clock
} from 'lucide-react'

interface StatCardProps {
  title: string
  value: string | number
  change: number
  changeText: string
  icon: React.ReactNode
  trend: 'up' | 'down'
  color: string
}

function StatCard({ title, value, change, changeText, icon, trend, color }: StatCardProps) {
  return (
    <div className="group relative overflow-hidden rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5 transition-all duration-300 hover:shadow-xl hover:shadow-slate-300/50 hover:-translate-y-1">
      {/* Background gradient */}
      <div className={`absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-to-br from-${color}-400 to-${color}-600 opacity-10 transition-all duration-500 group-hover:scale-150`} />

      <div className="relative">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <p className="text-sm font-medium text-slate-600">{title}</p>
            <p className="mt-2 text-3xl font-bold text-slate-900">{value}</p>
            <div className="mt-2 flex items-center space-x-2">
              <span className={`inline-flex items-center text-sm font-medium ${
                trend === 'up' ? 'text-green-600' : 'text-red-600'
              }`}>
                {trend === 'up' ? (
                  <ArrowUpRight className="h-4 w-4" />
                ) : (
                  <ArrowDownRight className="h-4 w-4" />
                )}
                <span>{Math.abs(change)}%</span>
              </span>
              <span className="text-sm text-slate-500">{changeText}</span>
            </div>
          </div>
          <div className={`flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-${color}-500 to-${color}-600 text-white shadow-lg shadow-${color}-500/30`}>
            {icon}
          </div>
        </div>
      </div>
    </div>
  )
}

interface RecentActivity {
  id: string
  type: string
  description: string
  time: string
  status: string
}

export default function DashboardPage() {
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    totalBlogs: 0,
  })

  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])

  useEffect(() => {
    // Fetch statistics
    const fetchStats = async () => {
      try {
        // Fetch applications count
        const appsRes = await fetch('http://localhost:3001/api/applications')
        if (appsRes.ok) {
          const appsData = await appsRes.json()
          setStats({
            totalApplications: appsData.meta?.total || 0,
            pendingApplications: 0, // Would need filtering
            approvedApplications: 0,
            totalBlogs: 0,
          })
        }

        // Fetch blogs count
        const blogsRes = await fetch('http://localhost:3001/api/blogs')
        if (blogsRes.ok) {
          const blogsData = await blogsRes.json()
          setStats(prev => ({ ...prev, totalBlogs: blogsData.meta?.total || 0 }))
        }

        // Mock recent activity
        setRecentActivity([
          { id: '1', type: 'application', description: 'New visa application submitted', time: '5 minutes ago', status: 'pending' },
          { id: '2', type: 'blog', description: 'Blog post "Travel Tips 2024" published', time: '1 hour ago', status: 'completed' },
          { id: '3', type: 'application', description: 'Visa approved for John Smith', time: '2 hours ago', status: 'approved' },
          { id: '4', type: 'blog', description: 'New blog post created', time: '3 hours ago', status: 'draft' },
          { id: '5', type: 'application', description: 'Application requires additional documents', time: '5 hours ago', status: 'action_required' },
        ])
      } catch (error) {
        console.error('Failed to fetch stats:', error)
      }
    }

    fetchStats()
  }, [])

  return (
    <DashboardLayout>
      <div className="space-y-8">
        {/* Page header */}
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Dashboard Overview</h2>
            <p className="mt-1 text-sm text-slate-600">
              Welcome back! Here's what's happening with your visa application platform.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <button className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-900/5 hover:bg-slate-50">
              <Calendar className="mr-2 h-4 w-4" />
              Last 7 days
            </button>
            <button className="rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-blue-500/30 hover:shadow-blue-600/40">
              Export Report
            </button>
          </div>
        </div>

        {/* Stats grid */}
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total Applications"
            value={stats.totalApplications}
            change={12}
            changeText="vs last month"
            icon={<Users className="h-6 w-6" />}
            trend="up"
            color="blue"
          />
          <StatCard
            title="Pending Review"
            value={stats.pendingApplications}
            change={8}
            changeText="needs attention"
            icon={<Clock className="h-6 w-6" />}
            trend="up"
            color="amber"
          />
          <StatCard
            title="Approved"
            value={stats.approvedApplications}
            change={23}
            changeText="success rate"
            icon={<TrendingUp className="h-6 w-6" />}
            trend="up"
            color="green"
          />
          <StatCard
            title="Total Blogs"
            value={stats.totalBlogs}
            change={5}
            changeText="published articles"
            icon={<FileText className="h-6 w-6" />}
            trend="up"
            color="purple"
          />
        </div>

        {/* Recent activity */}
        <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-lg font-semibold text-slate-900">Recent Activity</h3>
            <button className="text-sm font-medium text-blue-600 hover:text-blue-700">
              View all
            </button>
          </div>
          <div className="space-y-4">
            {recentActivity.map((activity) => (
              <div
                key={activity.id}
                className="flex items-start space-x-4 rounded-xl p-4 transition-colors hover:bg-slate-50"
              >
                <div className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full ${
                  activity.status === 'approved' || activity.status === 'completed'
                    ? 'bg-green-100 text-green-600'
                    : activity.status === 'pending'
                    ? 'bg-amber-100 text-amber-600'
                    : activity.status === 'action_required'
                    ? 'bg-red-100 text-red-600'
                    : 'bg-slate-100 text-slate-600'
                }`}>
                  <Activity className="h-5 w-5" />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-slate-900">{activity.description}</p>
                  <p className="mt-1 text-xs text-slate-500">{activity.time}</p>
                </div>
                <span className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-medium ${
                  activity.status === 'approved' || activity.status === 'completed'
                    ? 'bg-green-100 text-green-700'
                    : activity.status === 'pending'
                    ? 'bg-amber-100 text-amber-700'
                    : activity.status === 'action_required'
                    ? 'bg-red-100 text-red-700'
                    : 'bg-slate-100 text-slate-700'
                }`}>
                  {activity.status === 'approved' ? 'Approved' : activity.status === 'completed' ? 'Published' : activity.status === 'pending' ? 'Pending' : activity.status === 'action_required' ? 'Action Required' : 'Draft'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quick actions */}
        <div>
          <h3 className="mb-4 text-lg font-semibold text-slate-900">Quick Actions</h3>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <button className="flex items-center space-x-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-left text-white shadow-lg shadow-blue-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-600/40">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">New Application</p>
                <p className="text-sm text-blue-100">Create visa application</p>
              </div>
            </button>

            <button className="flex items-center space-x-4 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 p-6 text-left text-white shadow-lg shadow-purple-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-600/40">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <FileText className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">Write Blog</p>
                <p className="text-sm text-purple-100">Create new post</p>
              </div>
            </button>

            <button className="flex items-center space-x-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 text-left text-white shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-600/40">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <p className="font-semibold">View Reports</p>
                <p className="text-sm text-emerald-100">Analytics & insights</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </DashboardLayout>
  )
}
