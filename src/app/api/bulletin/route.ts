import { db } from '@/lib/db';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const studentId = searchParams.get('studentId');
    const trimester = searchParams.get('trimester');

    if (!studentId || !trimester) {
      return NextResponse.json({ error: 'studentId et trimester requis' }, { status: 400 });
    }

    const tri = parseInt(trimester);

    // Get student info
    const student = await db.student.findUnique({
      where: { id: studentId },
      include: { classe: true },
    });

    if (!student) {
      return NextResponse.json({ error: 'Élève non trouvé' }, { status: 404 });
    }

    // Get subjects
    const subjects = await db.subject.findMany({ orderBy: { name: 'asc' } });

    // Get grades for this student, trimester
    const grades = await db.grade.findMany({
      where: { studentId, trimester: tri },
      include: { subject: true },
      orderBy: { date: 'asc' },
    });

    // Calculate subject averages
    const subjectAverages = subjects.map(subject => {
      const subjectGrades = grades.filter(g => g.subjectId === subject.id);
      const avg = subjectGrades.length > 0
        ? subjectGrades.reduce((s, g) => s + g.score, 0) / subjectGrades.length
        : null;
      return {
        subject: subject.name,
        coefficient: subject.coefficient,
        average: avg ? Math.round(avg * 100) / 100 : null,
        grades: subjectGrades.map(g => ({ score: g.score, maxScore: g.maxScore, examType: g.examType, date: g.date })),
      };
    });

    // Weighted general average
    const weightedSum = subjectAverages.reduce((s, sa) => {
      return s + (sa.average || 0) * sa.coefficient;
    }, 0);
    const totalCoeff = subjectAverages.reduce((s, sa) => s + sa.coefficient, 0);
    const generalAverage = totalCoeff > 0 ? Math.round((weightedSum / totalCoeff) * 100) / 100 : null;

    // Class ranking
    const classmates = await db.student.findMany({
      where: { classId: student.classId, status: 'actif' },
    });

    const classRankings = await Promise.all(
      classmates.map(async (classmate) => {
        const mateGrades = await db.grade.findMany({
          where: { studentId: classmate.id, trimester: tri },
          include: { subject: true },
        });
        const mateSubjectAvgs = subjects.map(subject => {
          const sg = mateGrades.filter(g => g.subjectId === subject.id);
          return sg.length > 0 ? sg.reduce((s, g) => s + g.score, 0) / sg.length : 0;
        });
        const mateWeighted = mateSubjectAvgs.reduce((s, avg, i) => s + avg * subjects[i].coefficient, 0);
        return {
          studentId: classmate.id,
          name: `${classmate.firstName} ${classmate.lastName}`,
          average: totalCoeff > 0 ? mateWeighted / totalCoeff : 0,
        };
      })
    );

    classRankings.sort((a, b) => b.average - a.average);
    const rank = classRankings.findIndex(r => r.studentId === studentId) + 1;
    const totalInClass = classRankings.length;

    // Get appreciation based on average
    const appreciation = generalAverage
      ? generalAverage >= 16 ? 'Excellent'
        : generalAverage >= 14 ? 'Très Bien'
        : generalAverage >= 12 ? 'Bien'
        : generalAverage >= 10 ? 'Assez Bien'
        : generalAverage >= 8 ? 'Passable'
        : 'Insuffisant'
      : 'N/A';

    // Attendance summary for this trimester
    const attendance = await db.attendance.findMany({
      where: {
        studentId,
        date: {
          gte: tri === 1 ? '2025-09-01' : tri === 2 ? '2026-01-01' : '2026-04-01',
          lte: tri === 1 ? '2025-12-31' : tri === 2 ? '2026-03-31' : '2026-06-30',
        },
      },
    });

    const attendanceSummary = {
      total: attendance.length,
      present: attendance.filter(a => a.status === 'présent').length,
      absent: attendance.filter(a => a.status === 'absent').length,
      late: attendance.filter(a => a.status === 'retard').length,
    };

    return NextResponse.json({
      student: {
        firstName: student.firstName,
        lastName: student.lastName,
        dateOfBirth: student.dateOfBirth,
        class: student.classe.name,
        level: student.classe.level,
      },
      trimester: tri,
      schoolYear: student.classe.schoolYear,
      subjectAverages,
      generalAverage,
      rank,
      totalInClass,
      appreciation,
      attendanceSummary,
    });
  } catch {
    return NextResponse.json({ error: 'Erreur lors de la génération du bulletin' }, { status: 500 });
  }
}
