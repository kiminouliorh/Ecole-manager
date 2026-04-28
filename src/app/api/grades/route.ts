import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const subjectId = searchParams.get('subjectId');
    const trimester = searchParams.get('trimester');
    const classId = searchParams.get('classId');

    const where: Record<string, unknown> = {};
    if (studentId) where.studentId = studentId;
    if (subjectId) where.subjectId = subjectId;
    if (trimester) where.trimester = parseInt(trimester);

    if (classId) {
      where.student = { classId };
    }

    const grades = await db.grade.findMany({
      where,
      include: { student: { include: { classe: true } }, subject: true },
      orderBy: [{ date: 'desc' }],
    });
    return NextResponse.json(grades);
  } catch {
    return NextResponse.json({ error: 'Erreur lors du chargement des notes' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const grade = await db.grade.create({
      data: body,
      include: { student: true, subject: true },
    });
    return NextResponse.json(grade, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la création' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    const grade = await db.grade.update({
      where: { id },
      data,
      include: { student: true, subject: true },
    });
    return NextResponse.json(grade);
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la mise à jour' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 });
    await db.grade.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }
}
