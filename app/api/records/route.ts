import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const { searchParams } = new URL(req.url)
  const moduleId = searchParams.get('moduleId')

  const where: any = { userId: session.user.id }
  if (moduleId) where.moduleId = moduleId

  const records = await prisma.record.findMany({
    where,
    orderBy: { createdAt: 'desc' },
  })

  return NextResponse.json(
    records.map((r) => ({
      id: r.id,
      moduleId: r.moduleId,
      title: r.title,
      done: r.done,
      current: r.current,
      target: r.target,
      unit: r.unit,
      note: r.note,
      content: r.content,
      mood: r.mood,
      meta: r.meta ? JSON.parse(r.meta) : {},
      log: r.log ? JSON.parse(r.log) : {},
      date: r.date,
      createdAt: r.createdAt,
    }))
  )
}

export async function POST(req: Request) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  try {
    const body = await req.json()
    const record = await prisma.record.create({
      data: {
        userId: session.user.id,
        moduleId: body.moduleId,
        title: body.title || '',
        done: body.done ?? null,
        current: body.current ?? null,
        target: body.target ?? null,
        unit: body.unit || null,
        note: body.note || null,
        content: body.content || null,
        mood: body.mood || null,
        meta: JSON.stringify(body.meta || {}),
        log: JSON.stringify(body.log || {}),
        date: body.date || null,
      },
    })

    return NextResponse.json({ id: record.id })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '创建失败' }, { status: 500 })
  }
}
