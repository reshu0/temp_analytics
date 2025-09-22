import React, { useState, useEffect } from 'react'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts'
import eventsData from './data/events.json'

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8', '#82CA9D', '#FFC658']

function App() {
  const [analytics, setAnalytics] = useState(null)
  const [prompt, setPrompt] = useState('')
  const [summary, setSummary] = useState('')

  useEffect(() => {
    const calculateAnalytics = () => {
      // Overall Summary
      const totalEvents = eventsData.length
      const uniqueUsers = [...new Set(eventsData.map(e => e.userId))].length
      const timestamps = eventsData.map(e => new Date(e.ts))
      const timeRange = {
        start: new Date(Math.min(...timestamps)),
        end: new Date(Math.max(...timestamps))
      }

      // User-level Activity
      const userActivity = {}
      eventsData.forEach(event => {
        if (!userActivity[event.userId]) {
          userActivity[event.userId] = {
            events: 0,
            actions: {},
            pages: new Set(),
            targets: new Set(),
            scrolls: []
          }
        }
        userActivity[event.userId].events++
        userActivity[event.userId].actions[event.action] = (userActivity[event.userId].actions[event.action] || 0) + 1

        if (event.meta?.page) userActivity[event.userId].pages.add(event.meta.page)
        if (event.meta?.target) userActivity[event.userId].targets.add(event.meta.target)
        if (event.action === 'scroll' && event.meta?.depth) {
          userActivity[event.userId].scrolls.push({
            depth: event.meta.depth,
            timestamp: event.ts
          })
        }
      })

      // Event Type Distribution
      const eventTypes = {}
      eventsData.forEach(event => {
        eventTypes[event.action] = (eventTypes[event.action] || 0) + 1
      })

      // Page-level Interactions
      const pageInteractions = {}
      eventsData.forEach(event => {
        if (event.meta?.page) {
          if (!pageInteractions[event.meta.page]) {
            pageInteractions[event.meta.page] = { impressions: 0, clicks: 0, scrolls: 0 }
          }
          pageInteractions[event.meta.page][event.action + 's']++
        }
      })

      // Target-level Interactions
      const targetInteractions = {}
      eventsData.forEach(event => {
        if (event.meta?.target) {
          targetInteractions[event.meta.target] = (targetInteractions[event.meta.target] || 0) + 1
        }
      })

      // Scroll Behavior Insights
      const scrollBehavior = eventsData
        .filter(event => event.action === 'scroll' && event.meta?.depth)
        .map(event => ({
          userId: event.userId,
          depth: parseInt(event.meta.depth),
          timestamp: event.ts,
          time: new Date(event.ts).toLocaleTimeString()
        }))

      // Hourly Distribution
      const hourlyDistribution = {}
      eventsData.forEach(event => {
        const hour = new Date(event.ts).getHours()
        hourlyDistribution[hour] = (hourlyDistribution[hour] || 0) + 1
      })

      // Engagement Metrics
      const engagementMetrics = Object.entries(userActivity).map(([userId, data]) => ({
        userId,
        totalEvents: data.events,
        uniquePages: data.pages.size,
        uniqueTargets: data.targets.size,
        scrollDepth: data.scrolls.length > 0 ? Math.max(...data.scrolls.map(s => parseInt(s.depth))) : 0,
        engagementScore: data.events + (data.pages.size * 2) + (data.targets.size * 3) + (data.scrolls.length * 5)
      }))

      // Chart Data Preparation
      const eventTypeChart = Object.entries(eventTypes).map(([type, count]) => ({
        name: type,
        value: count
      }))

      const pageChart = Object.entries(pageInteractions).map(([page, stats]) => ({
        page,
        impressions: stats.impressions,
        clicks: stats.clicks,
        scrolls: stats.scrolls
      }))

      const targetChart = Object.entries(targetInteractions).map(([target, count]) => ({
        target,
        interactions: count
      }))

      const hourlyChart = Object.entries(hourlyDistribution).map(([hour, count]) => ({
        hour: `${hour}:00`,
        events: count
      })).sort((a, b) => parseInt(a.hour) - parseInt(b.hour))

      setAnalytics({
        overallSummary: {
          totalEvents,
          uniqueUsers,
          timeRange: `${timeRange.start.toLocaleString()} to ${timeRange.end.toLocaleString()}`,
          durationMinutes: ((timeRange.end - timeRange.start) / (1000 * 60)).toFixed(1)
        },
        userActivity,
        eventTypes,
        pageInteractions,
        targetInteractions,
        scrollBehavior,
        engagementMetrics,
        charts: {
          eventTypeChart,
          pageChart,
          targetChart,
          hourlyChart
        }
      })
    }

    calculateAnalytics()
  }, [])

  const generateSummary = () => {
    if (!analytics) return

    const mockResponse = `📊 **Analytics Summary**\n\n` +
      `**Overall Metrics:** ${analytics.overallSummary.totalEvents} events across ${analytics.overallSummary.uniqueUsers} users over ${analytics.overallSummary.durationMinutes} minutes.\n\n` +
      `**User Engagement:** ${Object.entries(analytics.userActivity).map(([user, data]) => `${user} (${data.events} events, ${data.pages.size} pages)`).join(', ')}.\n\n` +
      `**Event Distribution:** ${Object.entries(analytics.eventTypes).map(([type, count]) => `${type}: ${count}`).join(', ')}.\n\n` +
      `**Page Performance:** ${Object.entries(analytics.pageInteractions).map(([page, stats]) => `${page}: ${stats.impressions} impressions, ${stats.clicks} clicks`).join('; ')}.\n\n` +
      `**CTA Performance:** ${Object.entries(analytics.targetInteractions).map(([target, count]) => `${target}: ${count} clicks`).join(', ')}.\n\n` +
      `**Scroll Insights:** ${analytics.scrollBehavior.length} scroll events with depths up to ${Math.max(...analytics.scrollBehavior.map(s => s.depth))}%.\n\n` +
      `**User Prompt:** "${prompt}"`

    setSummary(mockResponse)
  }

  if (!analytics) {
    return <div className="flex items-center justify-center min-h-screen text-gray-600">Loading analytics...</div>
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">📈 Event Analytics Dashboard</h1>
          <p className="text-gray-600">Interactive insights from user engagement data</p>
        </header>

        {/* Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-blue-500">
            <div className="text-sm text-gray-500">Total Events</div>
            <div className="text-2xl font-bold text-blue-600">{analytics.overallSummary.totalEvents}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-green-500">
            <div className="text-sm text-gray-500">Unique Users</div>
            <div className="text-2xl font-bold text-green-600">{analytics.overallSummary.uniqueUsers}</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-purple-500">
            <div className="text-sm text-gray-500">Time Range</div>
            <div className="text-sm font-semibold text-purple-600">{analytics.overallSummary.durationMinutes} min</div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-4 border-l-4 border-orange-500">
            <div className="text-sm text-gray-500">Avg Events/User</div>
            <div className="text-2xl font-bold text-orange-600">
              {(analytics.overallSummary.totalEvents / analytics.overallSummary.uniqueUsers).toFixed(1)}
            </div>
          </div>
        </div>

        {/* Main Analytics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          {/* Event Type Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">📊 Event Type Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={analytics.charts.eventTypeChart}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, value }) => `${name}: ${value}`}
                    outerRadius={80}
                    dataKey="value"
                  >
                    {analytics.charts.eventTypeChart.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Page Interactions */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">🌐 Page Interactions</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analytics.charts.pageChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="page" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="impressions" fill="#0088FE" name="Impressions" />
                  <Bar dataKey="clicks" fill="#00C49F" name="Clicks" />
                  <Bar dataKey="scrolls" fill="#FFBB28" name="Scrolls" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* User Activity */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">👥 User Activity</h3>
            <div className="space-y-3">
              {analytics.engagementMetrics.map(user => (
                <div key={user.userId} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <div>
                    <span className="font-semibold">{user.userId}</span>
                    <span className="text-sm text-gray-500 ml-2">{user.totalEvents} events</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm">{user.uniquePages} pages</div>
                    <div className="text-xs text-gray-500">Score: {user.engagementScore}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Target Interactions */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">🎯 Target Interactions</h3>
            <div className="space-y-3">
              {analytics.charts.targetChart.map((item, index) => (
                <div key={item.target} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                  <span className="font-medium">{item.target}</span>
                  <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-sm font-semibold">
                    {item.interactions} clicks
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Scroll Behavior */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">📜 Scroll Behavior</h3>
            <div className="space-y-2">
              {analytics.scrollBehavior.map((scroll, index) => (
                <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                  <span className="text-sm">User {scroll.userId}</span>
                  <span className="text-sm font-semibold">{scroll.depth}% depth</span>
                  <span className="text-xs text-gray-500">{scroll.time}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Hourly Distribution */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-700 mb-4">⏰ Hourly Distribution</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={analytics.charts.hourlyChart}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="hour" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="events" stroke="#8884d8" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* LLM Prompt Interface */}
        <div className="bg-white rounded-xl shadow-lg p-6 mb-8">
          <h3 className="text-lg font-semibold text-gray-700 mb-4">🤖 AI Insights Generator</h3>
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Enter your prompt for detailed analysis:
              </label>
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="e.g., Summarize the key engagement patterns and suggest improvements..."
                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                rows="3"
              />
            </div>
            <button
              onClick={generateSummary}
              className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-6 py-2 rounded-lg hover:from-blue-700 hover:to-purple-700 transition-all duration-200"
            >
              Generate AI Summary
            </button>
            {summary && (
              <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h4 className="font-semibold text-blue-700 mb-2">AI Analysis:</h4>
                <pre className="text-gray-700 whitespace-pre-wrap text-sm">{summary}</pre>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default App