import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const status = searchParams.get('status');
    const paymentType = searchParams.get('paymentType');

    const where: Record<string, unknown> = {};
    if (studentId) where.studentId = studentId;
    if (status) where.status = status;
    if (paymentType) where.paymentType = paymentType;

    const payments = await db.payment.findMany({
      where,
      include: { student: { include: { classe: true } } },
      orderBy: { date: 'desc' },
    });
    return NextResponse.json(payments);
  } catch {
    return NextResponse.json({ error: 'Erreur lors du chargement des paiements' }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const payment = await db.payment.create({
      data: body,
      include: { student: true },
    });
    return NextResponse.json(payment, { status: 201 });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la création' }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, ...data } = body;
    const payment = await db.payment.update({
      where: { id },
      data,
      include: { student: true },
    });
    return NextResponse.json(payment);
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la mise à jour' }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');
    if (!id) return NextResponse.json({ error: 'ID requis' }, { status: 400 });
    await db.payment.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la suppression' }, { status: 500 });
  }
}
