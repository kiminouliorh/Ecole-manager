import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const date = searchParams.get('date');
    const classId = searchParams.get('classId');
    const studentId = searchParams.get('studentId');

    const where: Record<string, unknown> = {};
    if (date) where.date = date;
    if (classId) where.student = { classId };
    if (studentId) where.studentId = studentId;

    const attendance = await db.attendance.findMany({
      where,
      include: { student: { include: { classe: true } } },
      orderBy: [{ date: 'desc' }, { student: { lastName: 'asc' } }],
    });
    return NextResponse.json(attendance);
  } catch {
    return NextResponse.json({ error: "Erreur lors du chargement de l'appel" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const records = Array.isArray(body) ? body : [body];

    const result = await Promise.all(
      records.map(async (record: Record<string, string>) => {
        // Upsert: delete existing for this student+date, then create
        await db.attendance.deleteMany({
          where: { studentId: record.studentId, date: record.date },
        });
        return db.attendance.create({ data: record });
      })
    );
    return NextResponse.json(result, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Erreur lors de l'enregistrement" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 });
    await db.attendance.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }
}
