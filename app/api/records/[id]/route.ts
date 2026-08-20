import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  try {
    const existing = await prisma.record.findFirst({
      where: { id: params.id, userId: session.user.id },
    })
    if (!existing) {
      return NextResponse.json({ error: '记录不存在' }, { status: 404 })
    }

    const body = await req.json()
    const data: any = {}
    if ('title' in body) data.title = body.title
    if ('done' in body) data.done = body.done
    if ('current' in body) data.current = body.current
    if ('target' in body) data.target = body.target
    if ('unit' in body) data.unit = body.unit
    if ('note' in body) data.note = body.note
    if ('content' in body) data.content = body.content
    if ('mood' in body) data.mood = body.mood
    if ('date' in body) data.date = body.date
    if ('meta' in body) data.meta = JSON.stringify(body.meta)
    if ('log' in body) data.log = JSON.stringify(body.log)

    await prisma.record.update({
      where: { id: params.id },
      data,
    })

    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '更新失败' }, { status: 500 })
  }
}

export async function DELETE(req: Request, { params }: { params: { id: string } }) {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  try {
    const existing = await prisma.record.findFirst({
      where: { id: params.id, userId: session.user.id },
    })
    if (!existing) {
      return NextResponse.json({ error: '记录不存在' }, { status: 404 })
    }

    await prisma.record.delete({ where: { id: params.id } })
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '删除失败' }, { status: 500 })
  }
}
