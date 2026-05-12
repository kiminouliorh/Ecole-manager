import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const parentId = searchParams.get('parentId');
    const date = searchParams.get('date');

    const where: Record<string, unknown> = {};
    if (studentId) where.studentId = studentId;
    if (date) where.date = date;
    if (parentId) where.student = { parentId };

    const records = await db.studentCheckInOut.findMany({
      where,
      include: {
        student: { include: { classe: true } },
        notedBy: { select: { firstName: true, lastName: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(records);
  } catch {
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const record = await db.studentCheckInOut.create({
      data: body,
      include: { student: true, notedBy: true },
    });
    return NextResponse.json(record, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur' }, { status: 500 });
  }
}
