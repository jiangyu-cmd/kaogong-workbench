'use client'

import { List, Check, BookOpen, Target, Briefcase, Pen, Plus, Trash2, Edit3 } from 'lucide-react'

const iconMap: Record<string, React.ElementType> = {
  list: List,
  check: Check,
  book: BookOpen,
  target: Target,
  briefcase: Briefcase,
  pen: Pen,
}

export function ModuleCard({
  module,
  records,
  onAdd,
  onEdit,
  onChange,
}: {
  module: any
  records: any[]
  onAdd: () => void
  onEdit: (r: any) => void
  onChange: () => void
}) {
  const Icon = iconMap[module.icon] || List
  const cfg = module.config || {}

  async function toggleDone(record: any) {
    await fetch(`/api/records/${record.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ done: !record.done }),
    })
    onChange()
  }

  async function toggleCheckin(record: any) {
    const t = new Date().toISOString().slice(0, 10)
    const log = { ...(record.log || {}) }
    if (log[t]) delete log[t]
    else log[t] = true
    await fetch(`/api/records/${record.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ log }),
    })
    onChange()
  }

  async function deleteRecord(id: string) {
    if (!confirm('确定删除这条记录吗？')) return
    await fetch(`/api/records/${id}`, { method: 'DELETE' })
    onChange()
  }

  function renderRecord(r: any) {
    if (module.type === 'todo') {
      return (
        <div key={r.id} className="flex items-start gap-3 py-2.5 border-b border-border last:border-0">
          <button
            onClick={() => toggleDone(r)}
            className={`mt-0.5 w-5 h-5 rounded-control border-2 flex items-center justify-center ${
              r.done ? 'bg-module-1 border-module-1 text-white' : 'border-border-input'
            }`}
          >
            {r.done && <Check size={14} />}
          </button>
          <div className="flex-1 min-w-0">
            <div className={`text-sm ${r.done ? 'line-through text-text-tertiary' : ''}`}>{r.title}</div>
            {r.note && <div className="text-xs text-text-secondary mt-0.5">{r.note}</div>}
          </div>
          <button onClick={() => onEdit(r)} className="text-text-tertiary hover:text-accent"><Edit3 size={14} /></button>
          <button onClick={() => deleteRecord(r.id)} className="text-text-tertiary hover:text-danger"><Trash2 size={14} /></button>
        </div>
      )
    }

    if (module.type === 'checkin') {
      const t = new Date().toISOString().slice(0, 10)
      const on = r.log?.[t]
      return (
        <div key={r.id} className="flex items-center justify-between py-2.5 border-b border-border last:border-0">
          <span className="text-sm">{r.title}</span>
          <button
            onClick={() => toggleCheckin(r)}
            className={`px-3 py-1 text-xs rounded-tile ${on ? 'bg-module-1 text-white' : 'bg-nested border border-border-input'}`}
          >
            {on ? '已打卡' : '打卡'}
          </button>
        </div>
      )
    }

    if (module.type === 'progress') {
      const pct = Math.min(100, Math.round(((r.current || 0) / (r.target || 1)) * 100))
      return (
        <div key={r.id} className="py-2.5 border-b border-border last:border-0">
          <div className="flex items-center justify-between text-sm mb-1.5">
            <span>{r.title}</span>
            <span className="text-text-secondary">{r.current}/{r.target} {r.unit}</span>
          </div>
          <div className="h-2 bg-nested rounded-full overflow-hidden">
            <div className="h-full rounded-full" style={{ width: `${pct}%`, backgroundColor: module.color }} />
          </div>
          <div className="flex justify-end gap-2 mt-1">
            <button onClick={() => onEdit(r)} className="text-text-tertiary hover:text-accent"><Edit3 size={14} /></button>
            <button onClick={() => deleteRecord(r.id)} className="text-text-tertiary hover:text-danger"><Trash2 size={14} /></button>
          </div>
        </div>
      )
    }

    return (
      <div key={r.id} className="py-2.5 border-b border-border last:border-0">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1 min-w-0">
            <div className="text-sm font-medium">{r.title}</div>
            {r.mood && <span className="inline-block mt-1 text-xs px-2 py-0.5 rounded-full bg-accent-muted text-accent">{r.mood}</span>}
            {r.content && <div className="text-xs text-text-secondary mt-1 line-clamp-2">{r.content}</div>}
          </div>
          <button onClick={() => onEdit(r)} className="text-text-tertiary hover:text-accent"><Edit3 size={14} /></button>
          <button onClick={() => deleteRecord(r.id)} className="text-text-tertiary hover:text-danger"><Trash2 size={14} /></button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-card rounded-card border border-border shadow-card p-5">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-tile flex items-center justify-center text-white" style={{ backgroundColor: module.color }}>
            <Icon size={18} />
          </div>
          <div>
            <h4 className="font-bold">{module.name}</h4>
            <p className="text-xs text-text-secondary">{cfg.desc || module.type}</p>
          </div>
        </div>
        <button
          onClick={onAdd}
          className="p-1.5 hover:bg-nested rounded-control text-text-secondary hover:text-accent"
        >
          <Plus size={18} />
        </button>
      </div>

      <div className="max-h-72 overflow-y-auto">
        {records.length === 0 ? (
          <div className="text-sm text-text-tertiary py-4 text-center">暂无记录</div>
        ) : (
          records.slice(0, 6).map(renderRecord)
        )}
      </div>

      {records.length > 6 && (
        <div className="text-xs text-text-tertiary text-center mt-2">还有 {records.length - 6} 条</div>
      )}
    </div>
  )
}
