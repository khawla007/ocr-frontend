"use client"

import React, { useEffect, useState } from 'react'
import { ProtectedRoute } from '@/components/auth/ProtectedRoute'
import { useAuth } from '@/contexts/AuthContext'
import Link from 'next/link'
import DashboardLayout from '@/components/dashboard/DashboardLayout'
import {
  Users,
  FileText,
  TrendingUp,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2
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

interface Application {
  id: string
  type: string
  status: 'Under Review' | 'Approved' | 'Draft' | 'Rejected'
  date: string
  progress: number
}

interface RecentActivity {
  id: string
  type: string
  description: string
  time: string
  status: string
}

export default function DashboardPage() {
  const { user, signOut } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    totalApplications: 0,
    pendingApplications: 0,
    approvedApplications: 0,
    totalBlogs: 0,
    successRate: 85,
  })
  const [applications, setApplications] = useState<Application[]>([])
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([])

  useEffect(() => {
    fetchData()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)

      // Fetch applications from API
      const appsRes = await fetch('http://localhost:3001/api/applications', {
        headers: {
          'Authorization': `Bearer ${user?.session?.access_token}`
        }
      })

      if (appsRes.ok) {
        const appsData = await appsRes.json()
        const items = appsData.data?.items || appsData.data || []
        setApplications(items)

        // Calculate stats
        const total = items.length
        const approved = items.filter((app: Application) => app.status === 'Approved').length
        const pending = items.filter((app: Application) => app.status === 'Under Review').length
        const successRate = total > 0 ? Math.round((approved / total) * 100) : 0

        setStats({
          totalApplications: total,
          pendingApplications: pending,
          approvedApplications: approved,
          totalBlogs: 0,
          successRate,
        })

        // Generate recent activity from applications
        const activity = items.slice(0, 5).map((app: Application) => ({
          id: app.id,
          type: 'application',
          description: `${app.type} - ${app.status}`,
          time: new Date(app.date).toLocaleDateString(),
          status: app.status.toLowerCase().replace(' ', '_'),
        }))
        setRecentActivity(activity)
      }

      // Fetch blogs count
      const blogsRes = await fetch('http://localhost:3001/api/blogs')
      if (blogsRes.ok) {
        const blogsData = await blogsRes.json()
        setStats(prev => ({ ...prev, totalBlogs: blogsData.meta?.total || 0 }))
      }
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error)

      // Set mock data as fallback
      setApplications([
        { id: '1', type: 'US Tourist Visa', status: 'Under Review', date: '2024-01-15', progress: 65 },
        { id: '2', type: 'UK Student Visa', status: 'Approved', date: '2024-01-10', progress: 100 },
        { id: '3', type: 'Canada Work Permit', status: 'Draft', date: '2024-01-20', progress: 25 }
      ])
      setStats({
        totalApplications: 3,
        pendingApplications: 1,
        approvedApplications: 1,
        totalBlogs: 0,
        successRate: 85,
      })
      setRecentActivity([
        { id: '1', type: 'application', description: 'New visa application submitted', time: '5 minutes ago', status: 'pending' },
        { id: '2', type: 'application', description: 'Visa approved for John Smith', time: '2 hours ago', status: 'approved' },
        { id: '3', type: 'application', description: 'Application requires additional documents', time: '5 hours ago', status: 'action_required' },
      ])
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch(status) {
      case 'Approved': return 'text-green-600 bg-green-100'
      case 'Under Review': return 'text-amber-600 bg-amber-100'
      case 'Draft': return 'text-slate-600 bg-slate-100'
      case 'Rejected': return 'text-red-600 bg-red-100'
      default: return 'text-blue-600 bg-blue-100'
    }
  }

  const getStatusIcon = (status: string) => {
    switch(status) {
      case 'Approved': return <CheckCircle2 className="h-4 w-4" />
      case 'Under Review': return <Clock className="h-4 w-4" />
      case 'Draft': return <FileText className="h-4 w-4" />
      case 'Rejected': return <XCircle className="h-4 w-4" />
      default: return <AlertCircle className="h-4 w-4" />
    }
  }

  if (loading) {
    return (
      <>
        <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 flex items-center justify-center">
          <div className="text-center">
            <Loader2 className="w-12 h-12 animate-spin text-blue-600 mx-auto mb-4" />
            <p className="text-gray-600">Loading dashboard...</p>
          </div>
        </div>
      </>
    )
  }

  return (
    <>
      <ProtectedRoute requireEmailVerified={true}>
        <DashboardLayout>
          <div className="space-y-8">
            {/* Welcome header */}
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-900">
                  Welcome back, {user?.user_metadata?.full_name || user?.email?.split('@')[0]}!
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Here's what's happening with your visa applications.
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button className="rounded-xl bg-white px-4 py-2 text-sm font-medium text-slate-700 shadow-sm ring-1 ring-slate-900/5 hover:bg-slate-50">
                  <Calendar className="mr-2 h-4 w-4 inline" />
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
                change={stats.successRate}
                changeText="success rate"
                icon={<TrendingUp className="h-6 w-6" />}
                trend="up"
                color="green"
              />
              <StatCard
                title="Blog Posts"
                value={stats.totalBlogs}
                change={5}
                changeText="published articles"
                icon={<FileText className="h-6 w-6" />}
                trend="up"
                color="purple"
              />
            </div>

            {/* Applications and Activity Grid */}
            <div className="grid gap-6 lg:grid-cols-2">
              {/* My Applications */}
              <div className="rounded-2xl bg-white p-6 shadow-lg shadow-slate-200/50 ring-1 ring-slate-900/5">
                <div className="mb-6 flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-slate-900">My Applications</h3>
                  <Link
                    href="/applications"
                    className="text-sm font-medium text-blue-600 hover:text-blue-700"
                  >
                    View all →
                  </Link>
                </div>

                {applications.length === 0 ? (
                  <div className="text-center py-8">
                    <FileText className="mx-auto h-12 w-12 text-slate-400 mb-4" />
                    <p className="text-slate-600 mb-4">No applications yet</p>
                    <Link
                      href="/visa/new"
                      className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm"
                    >
                      Start Application
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {applications.slice(0, 4).map((app) => (
                      <div
                        key={app.id}
                        className="flex items-center justify-between rounded-xl border border-slate-200 p-4 transition-all hover:border-blue-300 hover:bg-blue-50/30"
                      >
                        <div className="flex-1">
                          <div className="flex items-center space-x-3">
                            <div className={`flex h-10 w-10 items-center justify-center rounded-full ${
                              app.status === 'Approved'
                                ? 'bg-green-100 text-green-600'
                                : app.status === 'Under Review'
                                ? 'bg-amber-100 text-amber-600'
                                : 'bg-slate-100 text-slate-600'
                            }`}>
                              {getStatusIcon(app.status)}
                            </div>
                            <div>
                              <p className="font-medium text-slate-900">{app.type}</p>
                              <p className="text-xs text-slate-500">Applied {new Date(app.date).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="mt-3 ml-13">
                            <div className="flex items-center space-x-2">
                              <div className="flex-1 bg-slate-200 rounded-full h-1.5">
                                <div
                                  className="bg-blue-600 h-1.5 rounded-full transition-all duration-500"
                                  style={{ width: `${app.progress}%` }}
                                />
                              </div>
                              <span className="text-xs text-slate-600 font-medium">{app.progress}%</span>
                            </div>
                          </div>
                        </div>
                        <Link
                          href={`/applications/${app.id}`}
                          className="ml-4 text-sm text-blue-600 hover:text-blue-700 font-medium"
                        >
                          View →
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Recent Activity */}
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
            </div>

            {/* Quick actions */}
            <div>
              <h3 className="mb-4 text-lg font-semibold text-slate-900">Quick Actions</h3>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                <Link
                  href="/visa/new"
                  className="flex items-center space-x-4 rounded-2xl bg-gradient-to-br from-blue-500 to-blue-600 p-6 text-left text-white shadow-lg shadow-blue-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-blue-600/40"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                    <Users className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold">New Application</p>
                    <p className="text-sm text-blue-100">Create visa application</p>
                  </div>
                </Link>

                <Link
                  href="/dashboard/blogs"
                  className="flex items-center space-x-4 rounded-2xl bg-gradient-to-br from-purple-500 to-purple-600 p-6 text-left text-white shadow-lg shadow-purple-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-600/40"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                    <FileText className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold">Manage Blogs</p>
                    <p className="text-sm text-purple-100">Create & edit posts</p>
                  </div>
                </Link>

                <Link
                  href="/profile"
                  className="flex items-center space-x-4 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-600 p-6 text-left text-white shadow-lg shadow-emerald-500/30 transition-all duration-300 hover:scale-[1.02] hover:shadow-xl hover:shadow-emerald-600/40"
                >
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                  <div>
                    <p className="font-semibold">Edit Profile</p>
                    <p className="text-sm text-emerald-100">Update your info</p>
                  </div>
                </Link>
              </div>
            </div>
          </div>
        </DashboardLayout>
      </ProtectedRoute>
    </>
  )
}
