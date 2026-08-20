'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { isoToday } from '@/lib/utils'

export function RecordForm({
  module,
  record,
  onClose,
  onSaved,
}: {
  module: any
  record: any
  onClose: () => void
  onSaved: () => void
}) {
  const cfg = module.config || {}
  const fields = cfg.fields || []

  const [title, setTitle] = useState(record?.title || '')
  const [note, setNote] = useState(record?.note || '')
  const [content, setContent] = useState(record?.content || '')
  const [done, setDone] = useState(record?.done || false)
  const [current, setCurrent] = useState(record?.current ?? 0)
  const [target, setTarget] = useState(record?.target ?? 100)
  const [unit, setUnit] = useState(record?.unit || cfg.unit || '')
  const [mood, setMood] = useState(record?.mood || '')
  const [meta, setMeta] = useState<Record<string, string>>(record?.meta || {})
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)

    const payload: any = {
      moduleId: module.id,
      title,
      note: note || null,
      content: content || null,
      done: module.type === 'todo' ? done : null,
      current: module.type === 'progress' ? Number(current) : null,
      target: module.type === 'progress' ? Number(target) : null,
      unit: unit || null,
      mood: mood || null,
      meta,
      log: record?.log || {},
      date: record?.date || isoToday(),
    }

    const url = record ? `/api/records/${record.id}` : '/api/records'
    const method = record ? 'PUT' : 'POST'

    await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })

    setLoading(false)
    onSaved()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40">
      <div className="bg-card rounded-card shadow-overlay w-full max-w-lg max-h-[90vh] overflow-y-auto p-6">
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold">{record ? '编辑' : '新建'}{module.name}</h3>
          <button onClick={onClose} className="p-1 hover:bg-nested rounded-control">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1.5">标题</label>
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-border-input rounded-tile bg-surface-card focus:outline-none focus:ring-2 focus:ring-accent/20"
              required
            />
          </div>

          {module.type === 'todo' && (
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="done"
                checked={done}
                onChange={(e) => setDone(e.target.checked)}
                className="w-4 h-4"
              />
              <label htmlFor="done" className="text-sm">已完成</label>
            </div>
          )}

          {module.type === 'progress' && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-1.5">当前值</label>
                <input
                  type="number"
                  value={current}
                  onChange={(e) => setCurrent(e.target.value)}
                  className="w-full px-3 py-2 border border-border-input rounded-tile bg-surface-card"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5">目标值</label>
                <input
                  type="number"
                  value={target}
                  onChange={(e) => setTarget(e.target.value)}
                  className="w-full px-3 py-2 border border-border-input rounded-tile bg-surface-card"
                />
              </div>
            </div>
          )}

          {cfg.moods && (
            <div>
              <label className="block text-sm font-medium mb-1.5">状态/标签</label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full px-3 py-2 border border-border-input rounded-tile bg-surface-card"
              >
                <option value="">无</option>
                {cfg.moods.map((m: string) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          )}

          {fields.map((f: any) => (
            <div key={f.key}>
              <label className="block text-sm font-medium mb-1.5">{f.label}</label>
              {f.type === 'select' ? (
                <select
                  value={meta[f.key] || ''}
                  onChange={(e) => setMeta({ ...meta, [f.key]: e.target.value })}
                  className="w-full px-3 py-2 border border-border-input rounded-tile bg-surface-card"
                >
                  <option value="">请选择</option>
                  {f.options.map((o: string) => (
                    <option key={o} value={o}>{o}</option>
                  ))}
                </select>
              ) : (
                <input
                  value={meta[f.key] || ''}
                  onChange={(e) => setMeta({ ...meta, [f.key]: e.target.value })}
                  placeholder={f.placeholder}
                  className="w-full px-3 py-2 border border-border-input rounded-tile bg-surface-card"
                />
              )}
            </div>
          ))}

          <div>
            <label className="block text-sm font-medium mb-1.5">备注 / 正文</label>
            <textarea
              value={content || note}
              onChange={(e) => {
                if (module.type === 'note') setContent(e.target.value)
                else setNote(e.target.value)
              }}
              rows={4}
              className="w-full px-3 py-2 border border-border-input rounded-tile bg-surface-card focus:outline-none focus:ring-2 focus:ring-accent/20"
            />
          </div>

          <div className="flex gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 border border-border-input rounded-tile hover:bg-nested"
            >
              取消
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2.5 bg-accent text-on-accent rounded-tile font-medium hover:opacity-90 disabled:opacity-50"
            >
              {loading ? '保存中...' : '保存'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
