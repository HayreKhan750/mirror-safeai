import { Settings, Shield, AlertTriangle, Eye } from 'lucide-react'

export default function ConfigPage() {
  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <h1 className="text-3xl font-bold text-white">Gateway Configuration</h1>
      <div className="card space-y-6">
        <h3 className="font-semibold text-white flex items-center gap-2"><Shield className="w-5 h-5 text-rose-400" />Safety Layers</h3>
        {[
          { label: 'PII Detection', desc: 'GLiNER — detects and redacts names, emails, SSNs, credit cards', enabled: true },
          { label: 'Jailbreak Detection', desc: 'NemoJail — blocks prompt injection and jailbreak attempts', enabled: true },
          { label: 'Content Safety', desc: 'Nemotron-3.5-Safety — blocks hate, harassment, dangerous content', enabled: true },
          { label: 'Topic Control', desc: 'NemoGuard — enforces topic restrictions', enabled: false },
        ].map(layer => (
          <div key={layer.label} className="flex items-center justify-between py-3 border-b border-gray-800 last:border-0">
            <div>
              <div className="text-sm font-medium text-white">{layer.label}</div>
              <div className="text-xs text-gray-400 mt-0.5">{layer.desc}</div>
            </div>
            <div className={`w-10 h-5 rounded-full ${layer.enabled ? 'bg-rose-600' : 'bg-gray-700'} relative cursor-pointer`}>
              <div className={`w-4 h-4 bg-white rounded-full absolute top-0.5 transition-transform ${layer.enabled ? 'translate-x-5' : 'translate-x-0.5'}`} />
            </div>
          </div>
        ))}
      </div>
      <div className="card space-y-4">
        <h3 className="font-semibold text-white flex items-center gap-2"><AlertTriangle className="w-5 h-5 text-yellow-400" />Proxy Target</h3>
        <div><label className="label">Forward to AI Provider URL</label><input className="input" defaultValue="https://api.openai.com" placeholder="https://api.openai.com" /></div>
        <div className="bg-blue-900/20 border border-blue-800 rounded-lg p-3 text-xs text-blue-300">
          SafeAI Gateway scans all user messages before forwarding them to your target AI provider. Set PROXY_TARGET_URL in .env to configure.
        </div>
      </div>
      <div className="card">
        <h3 className="font-semibold text-white flex items-center gap-2 mb-3"><Eye className="w-5 h-5 text-gray-400" />Integration</h3>
        <div className="bg-gray-800 rounded-lg p-4">
          <div className="text-xs text-gray-400 mb-2">Drop-in API replacement:</div>
          <pre className="text-xs text-green-400 font-mono">{`// Instead of:\nfetch('https://api.openai.com/v1/chat/completions', ...)\n\n// Use SafeAI Gateway:\nfetch('http://localhost:3001/api/proxy/chat', ...)\n// Every message is scanned before forwarding`}</pre>
        </div>
      </div>
    </div>
  )
}
