import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const classId = searchParams.get('classId');
    const teacherId = searchParams.get('teacherId');

    const where: Record<string, unknown> = {};
    if (classId) where.classId = classId;
    if (teacherId) where.teacherId = teacherId;

    const slots = await db.timetableSlot.findMany({
      where,
      include: { classe: true, teacher: true, subject: true },
      orderBy: [{ dayOfWeek: 'asc' }, { startTime: 'asc' }],
    });
    return NextResponse.json(slots);
  } catch {
    return NextResponse.json({ error: 'Erreur lors du chargement de lemploi du temps' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const slot = await db.timetableSlot.create({
      data: body,
      include: { classe: true, teacher: true, subject: true },
    });
    return NextResponse.json(slot, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la création' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    const slot = await db.timetableSlot.update({
      where: { id },
      data,
      include: { classe: true, teacher: true, subject: true },
    });
    return NextResponse.json(slot);
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la mise à jour' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 });
    await db.timetableSlot.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }
}
