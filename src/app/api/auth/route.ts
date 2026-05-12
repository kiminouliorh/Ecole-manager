import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const login = body.login as string;
    const password = body.password as string;

    const user = await db.user.findUnique({
      where: { login },
      include: {
        teacher: true,
        children: {
          include: {
            classe: true,
            _count: { select: { grades: true, payments: true, attendance: true } },
          },
        },
      },
    });

    if (!user || user.password !== password) {
      return NextResponse.json({ error: 'Identifiants incorrects' }, { status: 401 });
    }

    const { password: _, ...safeUser } = user;
    return NextResponse.json(safeUser);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ error: 'Erreur serveur', detail: message }, { status: 500 });
  }
}
