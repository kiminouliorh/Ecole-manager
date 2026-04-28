import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const teachers = await db.teacher.findMany({
      include: { _count: { select: { timetable: true } } },
      orderBy: [{ lastName: 'asc' }, { firstName: 'asc' }],
    });
    return NextResponse.json(teachers);
  } catch {
    return NextResponse.json({ error: 'Erreur lors du chargement des enseignants' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const teacher = await db.teacher.create({ data: body });
    return NextResponse.json(teacher, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la création' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    const teacher = await db.teacher.update({ where: { id }, data });
    return NextResponse.json(teacher);
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la mise à jour' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 });
    await db.teacher.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }
}
