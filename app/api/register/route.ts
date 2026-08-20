import { NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { defaultModules } from '@/lib/default-data'

export async function POST(req: Request) {
  try {
    const { email, password, name } = await req.json()

    if (!email || !password) {
      return NextResponse.json({ error: '邮箱和密码不能为空' }, { status: 400 })
    }

    const existing = await prisma.user.findUnique({ where: { email } })
    if (existing) {
      return NextResponse.json({ error: '该邮箱已注册' }, { status: 409 })
    }

    const hashed = await bcrypt.hash(password, 10)

    const user = await prisma.user.create({
      data: {
        email,
        password: hashed,
        name: name || email.split('@')[0],
        modules: {
          create: defaultModules.map((m, idx) => ({
            key: m.key,
            name: m.name,
            type: m.type,
            icon: m.icon,
            color: m.color,
            sortOrder: idx,
            config: JSON.stringify(m.config || {}),
            seed: JSON.stringify(m.seed || []),
          })),
        },
      },
      include: { modules: true },
    })

    await prisma.record.createMany({
      data: user.modules.flatMap((m) => {
        const seed = defaultModules.find((dm) => dm.key === m.key)?.seed || []
        return seed.map((item: any) => ({
          userId: user.id,
          moduleId: m.id,
          title: item.title || '',
          done: item.done ?? null,
          current: item.current ?? null,
          target: item.target ?? null,
          unit: item.unit || null,
          note: item.note || null,
          content: item.content || null,
          mood: item.mood || null,
          meta: JSON.stringify(item.meta || {}),
          log: JSON.stringify(item.log || {}),
          date: item.date || null,
        }))
      }),
    })

    return NextResponse.json({ id: user.id, email: user.email, name: user.name })
  } catch (error) {
    console.error(error)
    return NextResponse.json({ error: '注册失败' }, { status: 500 })
  }
}
