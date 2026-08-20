import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth/next'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const session = await getServerSession(authOptions)
  if (!session?.user?.id) {
    return NextResponse.json({ error: '未登录' }, { status: 401 })
  }

  const modules = await prisma.module.findMany({
    where: { userId: session.user.id },
    orderBy: { sortOrder: 'asc' },
    include: {
      _count: { select: { records: true } },
    },
  })

  return NextResponse.json(
    modules.map((m) => ({
      id: m.id,
      key: m.key,
      name: m.name,
      type: m.type,
      icon: m.icon,
      color: m.color,
      sortOrder: m.sortOrder,
      config: m.config ? JSON.parse(m.config) : {},
      seed: m.seed ? JSON.parse(m.seed) : [],
      recordCount: m._count.records,
    }))
  )
}
