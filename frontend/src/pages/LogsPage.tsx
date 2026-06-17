import { useState, useEffect } from 'react'
import axios from 'axios'
import { FileWarning, AlertTriangle, CheckCircle, Filter } from 'lucide-react'

export default function LogsPage() {
  const [logs, setLogs] = useState<any[]>([])
  const [showBlocked, setShowBlocked] = useState(false)
  const [total, setTotal] = useState(0)

  const load = async (blocked: boolean) => {
    const r = await axios.get(`/api/logs?limit=50${blocked ? '&blocked=true' : ''}`)
    setLogs(r.data.logs ?? [])
    setTotal(r.data.total ?? 0)
  }

  useEffect(() => { load(showBlocked) }, [showBlocked])

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-white">Audit Logs</h1>
        <div className="flex items-center gap-3">
          <span className="text-sm text-gray-400">{total} entries</span>
          <button onClick={() => setShowBlocked(!showBlocked)}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm border transition-colors ${showBlocked ? 'bg-red-900/30 border-red-700 text-red-400' : 'bg-gray-800 border-gray-700 text-gray-400 hover:text-white'}`}>
            <Filter className="w-4 h-4" />{showBlocked ? 'Blocked Only' : 'All Logs'}
          </button>
        </div>
      </div>
      <div className="space-y-2">
        {logs.length === 0 && <div className="card text-center py-8 text-gray-500">No scan logs yet</div>}
        {logs.map((log: any) => (
          <div key={log.id} className={`card flex items-center justify-between py-3 ${!log.allowed ? 'border-red-900' : ''}`}>
            <div className="flex items-center gap-3">
              {log.allowed ? <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" /> : <AlertTriangle className="w-4 h-4 text-red-400 flex-shrink-0" />}
              <div>
                <div className="text-sm text-gray-200 max-w-md truncate">{log.message_preview}</div>
                <div className="text-xs text-gray-500 mt-0.5">{new Date(log.created_at).toLocaleString()}</div>
              </div>
            </div>
            <div className="flex items-center gap-2 flex-shrink-0">
              {log.pii_detected ? <span className="badge badge-yellow">PII</span> : null}
              {log.jailbreak_attempt ? <span className="badge badge-red">Jailbreak</span> : null}
              <span className="text-xs text-gray-500">{log.scan_duration_ms}ms</span>
              <span className={`badge ${log.allowed ? 'badge-green' : 'badge-red'}`}>{log.allowed ? 'Allowed' : 'Blocked'}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
