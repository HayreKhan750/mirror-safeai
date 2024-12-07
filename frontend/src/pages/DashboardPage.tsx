import { useState, useEffect } from 'react'
import axios from 'axios'
import { Shield, AlertTriangle, CheckCircle, Clock } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts'

export default function DashboardPage() {
  const [stats, setStats] = useState<any>(null)

  useEffect(() => { axios.get('/api/scan/stats').then(r => setStats(r.data)) }, [])

  if (!stats) return <div className="flex items-center justify-center py-20 text-gray-400">Loading...</div>

  const chartData = [
    { name: 'Total', count: stats.total, fill: '#6B7280' },
    { name: 'Blocked', count: stats.blocked, fill: '#EF4444' },
    { name: 'PII', count: stats.piiDetections, fill: '#F59E0B' },
    { name: 'Jailbreaks', count: stats.jailbreakAttempts, fill: '#8B5CF6' },
    { name: 'Allowed', count: stats.total - stats.blocked, fill: '#10B981' },
  ]

  return (
    <div className="space-y-8">
      <h1 className="text-3xl font-bold text-white">Security Dashboard</h1>
      <div className="grid grid-cols-4 gap-4">
        <div className="card text-center">
          <Shield className="w-8 h-8 text-rose-400 mx-auto mb-2" />
          <div className="text-3xl font-bold text-white">{stats.total}</div>
          <div className="text-sm text-gray-400">Total Scanned</div>
        </div>
        <div className="card text-center">
          <AlertTriangle className="w-8 h-8 text-red-400 mx-auto mb-2" />
          <div className="text-3xl font-bold text-red-400">{stats.blocked}</div>
          <div className="text-sm text-gray-400">Blocked ({stats.blockRate})</div>
        </div>
        <div className="card text-center">
          <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
          <div className="text-3xl font-bold text-green-400">{stats.total - stats.blocked}</div>
          <div className="text-sm text-gray-400">Allowed</div>
        </div>
        <div className="card text-center">
          <Clock className="w-8 h-8 text-blue-400 mx-auto mb-2" />
          <div className="text-3xl font-bold text-blue-400">{stats.avgScanMs}ms</div>
          <div className="text-sm text-gray-400">Avg Scan Time</div>
        </div>
      </div>
      <div className="card">
        <h3 className="font-semibold text-white mb-4">Threat Breakdown</h3>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={chartData}>
            <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
            <XAxis dataKey="name" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
            <YAxis tick={{ fill: '#9CA3AF', fontSize: 12 }} />
            <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: '1px solid #374151', color: '#F9FAFB' }} />
            <Bar dataKey="count" fill="#EF4444" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
