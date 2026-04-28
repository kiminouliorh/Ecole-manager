import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const totalStudents = await db.student.count({ where: { status: 'actif' } });
    const totalClasses = await db.classe.count();
    const totalTeachers = await db.teacher.count();

    // Today's attendance
    const today = new Date().toISOString().split('T')[0];
    const todayAttendance = await db.attendance.findMany({ where: { date: today } });
    const presentToday = todayAttendance.filter(a => a.status === 'présent').length;
    const absentToday = todayAttendance.filter(a => a.status === 'absent').length;
    const lateToday = todayAttendance.filter(a => a.status === 'retard').length;

    // Payment stats
    const payments = await db.payment.findMany();
    const totalCollected = payments.filter(p => p.status === 'payé').reduce((s, p) => s + p.amount, 0);
    const pendingPayments = payments.filter(p => p.status === 'en_attente').reduce((s, p) => s + p.amount, 0);
    const pendingCount = payments.filter(p => p.status === 'en_attente').length;

    // Grade stats
    const grades = await db.grade.findMany();
    const avgScore = grades.length > 0 ? grades.reduce((s, g) => s + g.score, 0) / grades.length : 0;

    // Students per class
    const studentsPerClass = await db.classe.findMany({
      include: { _count: { select: { students: true } } },
    });

    // Attendance trend (last 7 weekdays)
    const attendanceTrend: { date: string; present: number; absent: number; late: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      if (d.getDay() === 0 || d.getDay() === 6) continue;
      const dateStr = d.toISOString().split('T')[0];
      const dayRecords = await db.attendance.findMany({ where: { date: dateStr } });
      attendanceTrend.push({
        date: dateStr,
        present: dayRecords.filter(a => a.status === 'présent').length,
        absent: dayRecords.filter(a => a.status === 'absent').length,
        late: dayRecords.filter(a => a.status === 'retard').length,
      });
    }

    // Payment breakdown by type
    const paymentByType: { type: string; paid: number; pending: number }[] = [];
    const types = ['Inscription', 'Scolarité', 'Cantine', 'Transport'];
    for (const type of types) {
      const typePayments = payments.filter(p => p.paymentType === type);
      paymentByType.push({
        type,
        paid: typePayments.filter(p => p.status === 'payé').reduce((s, p) => s + p.amount, 0),
        pending: typePayments.filter(p => p.status === 'en_attente').reduce((s, p) => s + p.amount, 0),
      });
    }

    return NextResponse.json({
      totalStudents,
      totalClasses,
      totalTeachers,
      presentToday,
      absentToday,
      lateToday,
      totalCollected,
      pendingPayments,
      pendingCount,
      avgScore: Math.round(avgScore * 100) / 100,
      studentsPerClass,
      attendanceTrend,
      paymentByType,
    });
  } catch {
    return NextResponse.json({ error: 'Erreur lors du chargement des statistiques' }, { status: 500 });
  }
}
