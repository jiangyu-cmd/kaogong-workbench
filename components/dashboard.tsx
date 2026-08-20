'use client'

import { useEffect, useState } from 'react'
import { useSession, signOut } from 'next-auth/react'
import { useRouter } from 'next/navigation'
import { dateStr, weekNum, today } from '@/lib/utils'
import { ModuleCard } from './module-card'
import { RecordForm } from './record-form'
import { Plus, LogOut, List, Check, BookOpen, Target, Briefcase, Pen } from 'lucide-react'

const iconMap: Record<string, React.ElementType> = {
  list: List,
  check: Check,
  book: BookOpen,
  target: Target,
  briefcase: Briefcase,
  pen: Pen,
}

export function Dashboard() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const [modules, setModules] = useState<any[]>([])
  const [records, setRecords] = useState<any[]>([])
  const [selectedModule, setSelectedModule] = useState<any>(null)
  const [editingRecord, setEditingRecord] = useState<any>(null)
  const [showForm, setShowForm] = useState(false)

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login')
    }
  }, [status, router])

  useEffect(() => {
    if (status !== 'authenticated') return
    loadData()
  }, [status])

  async function loadData() {
    const [mRes, rRes] = await Promise.all([fetch('/api/modules'), fetch('/api/records')])
    const mData = await mRes.json()
    const rData = await rRes.json()
    setModules(mData)
    setRecords(rData)
  }

  if (status === 'loading') {
    return <div className="p-10 text-center text-text-secondary">加载中...</div>
  }

  if (!session) return null

  const overview = modules.map((m) => {
    const modRecords = records.filter((r) => r.moduleId === m.id)
    if (m.type === 'todo') {
      const done = modRecords.filter((r) => r.done).length
      return { ...m, value: modRecords.length ? Math.round((done / modRecords.length) * 100) : 0, sub: `${done}/${modRecords.length} 项` }
    }
    if (m.type === 'checkin') {
      const t = today()
      const done = modRecords.filter((r) => r.log?.[t]).length
      return { ...m, value: modRecords.length ? Math.round((done / modRecords.length) * 100) : 0, sub: `${done}/${modRecords.length} 项` }
    }
    if (m.type === 'progress') {
      const total = modRecords.reduce((s, r) => s + Math.min(100, (r.current / r.target) * 100 || 0), 0)
      const value = modRecords.length ? Math.round(total / modRecords.length) : 0
      return { ...m, value, sub: `${modRecords.length} 项` }
    }
    return { ...m, value: modRecords.length, sub: `${modRecords.length} 条` }
  })

  return (
    <div className="min-h-screen">
      <header className="bg-drawer text-drawer-text">
        <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">考公 · 秋招工作台</h1>
            <p className="text-xs opacity-60">Civil Service & Career Prep</p>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm opacity-80">{session.user?.name || session.user?.email}</span>
            <button
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="p-2 hover:bg-white/10 rounded-tile"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <div className="flex items-end justify-between mb-6">
          <div>
            <h2 className="text-3xl font-bold">首页</h2>
            <p className="text-text-secondary mt-1">第 {weekNum()} 周 · {dateStr()}</p>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
          {overview.slice(0, 4).map((item) => {
            const Icon = iconMap[item.icon] || List
            return (
              <div key={item.id} className="bg-card rounded-card border border-border p-5 shadow-card">
                <div className="flex items-center gap-2 text-text-secondary mb-3">
                  <Icon size={18} style={{ color: item.color }} />
                  <span className="text-sm">{item.name}</span>
                </div>
                <div className="text-3xl font-bold">{item.value}{item.type === 'progress' || item.type === 'todo' || item.type === 'checkin' ? '%' : ''}</div>
                <div className="text-xs text-text-tertiary mt-1">{item.sub}</div>
              </div>
            )
          })}
        </div>

        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-bold">功能模块</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {modules.map((m) => (
            <ModuleCard
              key={m.id}
              module={m}
              records={records.filter((r) => r.moduleId === m.id)}
              onAdd={() => {
                setSelectedModule(m)
                setEditingRecord(null)
                setShowForm(true)
              }}
              onEdit={(record: any) => {
                setSelectedModule(m)
                setEditingRecord(record)
                setShowForm(true)
              }}
              onChange={loadData}
            />
          ))}
        </div>
      </main>

      {showForm && selectedModule && (
        <RecordForm
          module={selectedModule}
          record={editingRecord}
          onClose={() => setShowForm(false)}
          onSaved={loadData}
        />
      )}
    </div>
  )
}
