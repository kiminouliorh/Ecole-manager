import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('userId');
    const role = searchParams.get('role');
    if (!userId) return NextResponse.json({ error: 'userId requis' }, { status: 400 });

    const where: Record<string, unknown> = role === 'admin'
      ? { OR: [{ fromUserId: userId }, { toUserId: userId }] }
      : { toUserId: userId };

    const messages = await db.message.findMany({
      where,
      include: {
        fromUser: { select: { id: true, firstName: true, lastName: true, role: true } },
        toUser: { select: { id: true, firstName: true, lastName: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(messages);
  } catch {
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const message = await db.message.create({
      data: body,
      include: { fromUser: true, toUser: true },
    });
    return NextResponse.json(message, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const { id, isRead } = await request.json();
    await db.message.update({ where: { id }, data: { isRead } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}
