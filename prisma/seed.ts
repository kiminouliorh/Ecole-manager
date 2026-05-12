import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const studentNames = [
  { firstName: 'Lucas', lastName: 'Martin', gender: 'M' },
  { firstName: 'Emma', lastName: 'Dubois', gender: 'F' },
  { firstName: 'Nathan', lastName: 'Bernard', gender: 'M' },
  { firstName: 'Léa', lastName: 'Durand', gender: 'F' },
  { firstName: 'Hugo', lastName: 'Moreau', gender: 'M' },
  { firstName: 'Chloé', lastName: 'Laurent', gender: 'F' },
  { firstName: 'Enzo', lastName: 'Simon', gender: 'M' },
  { firstName: 'Manon', lastName: 'Michel', gender: 'F' },
  { firstName: 'Louis', lastName: 'Garcia', gender: 'M' },
  { firstName: 'Camille', lastName: 'Thomas', gender: 'F' },
  { firstName: 'Raphaël', lastName: 'Robert', gender: 'M' },
  { firstName: 'Jade', lastName: 'Richard', gender: 'F' },
  { firstName: 'Gabriel', lastName: 'Petit', gender: 'M' },
  { firstName: 'Inès', lastName: 'Leroy', gender: 'F' },
  { firstName: 'Arthur', lastName: 'Roux', gender: 'M' },
  { firstName: 'Alice', lastName: 'David', gender: 'F' },
  { firstName: 'Théo', lastName: 'Bertrand', gender: 'M' },
  { firstName: 'Sarah', lastName: 'Morel', gender: 'F' },
  { firstName: 'Adam', lastName: 'Fournier', gender: 'M' },
  { firstName: 'Louise', lastName: 'Girard', gender: 'F' },
  { firstName: 'Jules', lastName: 'Bonnet', gender: 'M' },
  { firstName: 'Eva', lastName: 'Dupont', gender: 'F' },
  { firstName: 'Maxime', lastName: 'Lambert', gender: 'M' },
  { firstName: 'Lina', lastName: 'Fontaine', gender: 'F' },
];

const parentNames = [
  'M. Jean Martin', 'Mme. Sophie Dubois', 'M. Pierre Bernard', 'M. Marc Durand',
  'Mme. Claire Moreau', 'M. Alain Laurent', 'Mme. Isabelle Simon', 'M. Paul Michel',
  'Mme. Marie Garcia', 'M. François Thomas', 'Mme. Nathalie Robert', 'M. Jacques Richard',
  'Mme. Anne Petit', 'M. Patrick Leroy', 'Mme. Christine Roux', 'M. Daniel David',
  'Mme. Véronique Bertrand', 'M. Eric Morel', 'Mme. Brigitte Fournier', 'M. Philippe Girard',
  'Mme. Hélène Bonnet', 'M. Laurent Dupont', 'Mme. Martine Lambert', 'M. Didier Fontaine',
];

const subjectsData = [
  { name: 'Mathématiques', code: 'MATH', coefficient: 4 },
  { name: 'Français', code: 'FRA', coefficient: 4 },
  { name: 'Anglais', code: 'ANG', coefficient: 3 },
  { name: 'Histoire-Géo', code: 'HG', coefficient: 3 },
  { name: 'Physique-Chimie', code: 'PC', coefficient: 3 },
  { name: 'SVT', code: 'SVT', coefficient: 2 },
  { name: 'EPS', code: 'EPS', coefficient: 2 },
  { name: 'Arts', code: 'ART', coefficient: 1 },
];

const teachersData = [
  { firstName: 'Jean', lastName: 'Dupont', phone: '06 12 34 56 78', email: 'jean.dupont@ecole.fr', subject: 'Mathématiques' },
  { firstName: 'Marie', lastName: 'Martin', phone: '06 23 45 67 89', email: 'marie.martin@ecole.fr', subject: 'Français' },
  { firstName: 'Paul', lastName: 'Bernard', phone: '06 34 56 78 90', email: 'paul.bernard@ecole.fr', subject: 'Anglais' },
  { firstName: 'Claire', lastName: 'Petit', phone: '06 45 67 89 01', email: 'claire.petit@ecole.fr', subject: 'Histoire-Géo' },
  { firstName: 'Marc', lastName: 'Leroy', phone: '06 56 78 90 12', email: 'marc.leroy@ecole.fr', subject: 'Physique-Chimie' },
  { firstName: 'Sophie', lastName: 'Moreau', phone: '06 67 89 01 23', email: 'sophie.moreau@ecole.fr', subject: 'SVT' },
  { firstName: 'Thomas', lastName: 'Roux', phone: '06 78 90 12 34', email: 'thomas.roux@ecole.fr', subject: 'EPS' },
  { firstName: 'Nathalie', lastName: 'Garcia', phone: '06 89 01 23 45', email: 'nathalie.garcia@ecole.fr', subject: 'Arts' },
];

const timeSlots = [
  { start: '08:00', end: '09:00' },
  { start: '09:00', end: '10:00' },
  { start: '10:00', end: '11:00' },
  { start: '11:00', end: '12:00' },
  { start: '14:00', end: '15:00' },
  { start: '15:00', end: '16:00' },
  { start: '16:00', end: '17:00' },
];

const rooms = ['Salle A1', 'Salle A2', 'Salle B1', 'Salle B2', 'Salle C1', 'Salle Gym', 'Salle Arts'];

function randomScore(min: number, max: number): number {
  return Math.round((Math.random() * (max - min) + min) * 2) / 2;
}

function formatDate(d: Date): string {
  return d.toISOString().split('T')[0];
}

async function main() {
  console.log('🌱 Seeding database...');

  // Clean existing data (order matters for foreign keys)
  await prisma.studentCheckInOut.deleteMany();
  await prisma.message.deleteMany();
  await prisma.user.deleteMany();
  await prisma.grade.deleteMany();
  await prisma.attendance.deleteMany();
  await prisma.payment.deleteMany();
  await prisma.timetableSlot.deleteMany();
  await prisma.student.deleteMany();
  await prisma.teacher.deleteMany();
  await prisma.subject.deleteMany();
  await prisma.classe.deleteMany();

  // Create classes
  const classes = await Promise.all([
    prisma.classe.create({ data: { name: '6ème A', level: '6ème', capacity: 30, schoolYear: '2025-2026' } }),
    prisma.classe.create({ data: { name: '6ème B', level: '6ème', capacity: 28, schoolYear: '2025-2026' } }),
    prisma.classe.create({ data: { name: '5ème A', level: '5ème', capacity: 30, schoolYear: '2025-2026' } }),
    prisma.classe.create({ data: { name: '4ème A', level: '4ème', capacity: 25, schoolYear: '2025-2026' } }),
  ]);
  console.log(`✅ Created ${classes.length} classes`);

  // Create subjects
  const subjects = await Promise.all(
    subjectsData.map(s => prisma.subject.create({ data: s }))
  );
  console.log(`✅ Created ${subjects.length} subjects`);

  // Create teachers
  const teachers = await Promise.all(
    teachersData.map(t => prisma.teacher.create({ data: t }))
  );
  console.log(`✅ Created ${teachers.length} teachers`);

  // Create students (spread across classes)
  const classAssignments = [0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3];
  const students = await Promise.all(
    studentNames.map((s, i) => {
      const classIdx = classAssignments[i];
      return prisma.student.create({
        data: {
          firstName: s.firstName,
          lastName: s.lastName,
          gender: s.gender,
          dateOfBirth: `${2009 + Math.floor(Math.random() * 3)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
          address: `${Math.floor(Math.random() * 50) + 1} Rue de la République, Paris`,
          phone: `06 ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')}`,
          email: `${s.firstName.toLowerCase()}.${s.lastName.toLowerCase()}@email.fr`,
          classId: classes[classIdx].id,
          status: 'actif',
          enrollDate: '2025-09-01',
          parentName: parentNames[i],
          parentPhone: `06 ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')} ${String(Math.floor(Math.random() * 99) + 1).padStart(2, '0')}`,
        }
      });
    })
  );
  console.log(`✅ Created ${students.length} students`);

  // Create grades for each student across subjects and trimesters
  const examTypes = ['Devoir', 'Examen', 'Contrôle'];
  const gradesData: { studentId: string; subjectId: string; trimester: number; examType: string; score: number; maxScore: number; date: string; comment?: string }[] = [];

  for (const student of students) {
    for (const subject of subjects) {
      for (let tri = 1; tri <= 3; tri++) {
        const numGrades = Math.floor(Math.random() * 2) + 2;
        for (let g = 0; g < numGrades; g++) {
          const examType = examTypes[Math.floor(Math.random() * examTypes.length)];
          const score = randomScore(5, 19);
          const month = tri === 1 ? 10 + g : tri === 2 ? 1 + g : 4 + g;
          const date = `2025-${String(month).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`;
          gradesData.push({
            studentId: student.id,
            subjectId: subject.id,
            trimester: tri,
            examType,
            score,
            maxScore: 20,
            date,
            comment: score >= 15 ? 'Très bon travail' : score >= 10 ? 'Satisfaisant' : 'Doit améliorer',
          });
        }
      }
    }
  }

  const BATCH_SIZE = 100;
  for (let i = 0; i < gradesData.length; i += BATCH_SIZE) {
    const batch = gradesData.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(g => prisma.grade.create({ data: g })));
  }
  console.log(`✅ Created ${gradesData.length} grades`);

  // Create attendance records for the last 2 weeks
  const today = new Date();
  const attendanceData: { studentId: string; date: string; status: string; reason?: string }[] = [];
  for (let d = 13; d >= 0; d--) {
    const date = new Date(today);
    date.setDate(date.getDate() - d);
    if (date.getDay() === 0 || date.getDay() === 6) continue;
    const dateStr = formatDate(date);
    for (const student of students) {
      const rand = Math.random();
      let status = 'présent';
      let reason: string | undefined;
      if (rand > 0.92) {
        status = 'absent';
        reason = 'Maladie';
      } else if (rand > 0.85) {
        status = 'retard';
        reason = 'Retard de transport';
      }
      attendanceData.push({ studentId: student.id, date: dateStr, status, reason });
    }
  }

  for (let i = 0; i < attendanceData.length; i += BATCH_SIZE) {
    const batch = attendanceData.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(a => prisma.attendance.create({ data: a })));
  }
  console.log(`✅ Created ${attendanceData.length} attendance records`);

  // Create payments
  const paymentTypes = ['Inscription', 'Scolarité', 'Cantine', 'Transport'];
  const paymentMethods = ['Espèces', 'Chèque', 'Virement'];
  const paymentsData: { studentId: string; amount: number; paymentType: string; method: string; status: string; date: string; receiptNumber: string; reference?: string }[] = [];

  for (const student of students) {
    paymentsData.push({
      studentId: student.id,
      amount: 150,
      paymentType: 'Inscription',
      method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
      status: 'payé',
      date: '2025-09-01',
      receiptNumber: `REC-${student.id.slice(-6).toUpperCase()}-INS`,
    });
    for (let tri = 1; tri <= 3; tri++) {
      const isPaid = Math.random() > 0.2 || tri === 1;
      paymentsData.push({
        studentId: student.id,
        amount: 800,
        paymentType: 'Scolarité',
        method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        status: isPaid ? 'payé' : (tri < 3 ? 'payé' : 'en_attente'),
        date: `2025-${String(tri * 3).padStart(2, '0')}-01`,
        receiptNumber: `REC-${student.id.slice(-6).toUpperCase()}-SCO-T${tri}`,
        reference: `FAC-2025-T${tri}`,
      });
    }
    if (Math.random() > 0.5) {
      paymentsData.push({
        studentId: student.id,
        amount: 250,
        paymentType: 'Cantine',
        method: paymentMethods[Math.floor(Math.random() * paymentMethods.length)],
        status: Math.random() > 0.3 ? 'payé' : 'en_attente',
        date: '2025-09-15',
        receiptNumber: `REC-${student.id.slice(-6).toUpperCase()}-CAN`,
      });
    }
    if (Math.random() > 0.6) {
      paymentsData.push({
        studentId: student.id,
        amount: 180,
        paymentType: 'Transport',
        method: 'Virement',
        status: Math.random() > 0.3 ? 'payé' : 'en_attente',
        date: '2025-09-10',
        receiptNumber: `REC-${student.id.slice(-6).toUpperCase()}-TRA`,
      });
    }
  }

  for (let i = 0; i < paymentsData.length; i += BATCH_SIZE) {
    const batch = paymentsData.slice(i, i + BATCH_SIZE);
    await Promise.all(batch.map(p => prisma.payment.create({ data: p })));
  }
  console.log(`✅ Created ${paymentsData.length} payments`);

  // Create timetable slots for each class
  const timetableData: { classId: string; teacherId: string; subjectId: string; dayOfWeek: number; startTime: string; endTime: string; room: string }[] = [];

  for (const classe of classes) {
    for (let day = 1; day <= 5; day++) {
      const daySubjects = [];
      const usedSlots = new Set<number>();
      for (let i = 0; i < 4; i++) {
        const slotIdx = Math.floor(Math.random() * timeSlots.length);
        if (!usedSlots.has(slotIdx)) {
          usedSlots.add(slotIdx);
          const subjIdx = (day + i) % subjects.length;
          const teacherIdx = (subjIdx) % teachers.length;
          daySubjects.push({ slotIdx, subjIdx, teacherIdx });
        }
      }
      for (const ds of daySubjects) {
        timetableData.push({
          classId: classe.id,
          teacherId: teachers[ds.teacherIdx].id,
          subjectId: subjects[ds.subjIdx].id,
          dayOfWeek: day,
          startTime: timeSlots[ds.slotIdx].start,
          endTime: timeSlots[ds.slotIdx].end,
          room: rooms[Math.floor(Math.random() * rooms.length)],
        });
      }
    }
  }

  await Promise.all(timetableData.map(t => prisma.timetableSlot.create({ data: t })));
  console.log(`✅ Created ${timetableData.length} timetable slots`);

  // ========== NEW: Create Users ==========

  // Admin user
  const adminUser = await prisma.user.create({
    data: { login: 'admin', password: 'admin', firstName: 'Admin', lastName: 'Ecole', role: 'admin', phone: '01 23 45 67 89', email: 'admin@ecole.fr' }
  });
  console.log(`✅ Created admin user`);

  // Teacher users (linked to existing teachers)
  const teacherUsers = await Promise.all([
    prisma.user.create({ data: { login: 'j.dupont', password: 'prof', firstName: 'Jean', lastName: 'Dupont', role: 'teacher', phone: '06 12 34 56 78', email: 'jean.dupont@ecole.fr', teacherId: teachers[0].id } }),
    prisma.user.create({ data: { login: 'm.martin', password: 'prof', firstName: 'Marie', lastName: 'Martin', role: 'teacher', phone: '06 23 45 67 89', email: 'marie.martin@ecole.fr', teacherId: teachers[1].id } }),
    prisma.user.create({ data: { login: 'p.bernard', password: 'prof', firstName: 'Paul', lastName: 'Bernard', role: 'teacher', phone: '06 34 56 78 90', email: 'paul.bernard@ecole.fr', teacherId: teachers[2].id } }),
    prisma.user.create({ data: { login: 'c.petit', password: 'prof', firstName: 'Claire', lastName: 'Petit', role: 'teacher', phone: '06 45 67 89 01', email: 'claire.petit@ecole.fr', teacherId: teachers[3].id } }),
  ]);
  console.log(`✅ Created ${teacherUsers.length} teacher users`);

  // Parent users (linked to first 12 students)
  const parentUsers = await Promise.all(
    students.slice(0, 12).map((student, i) => {
      const nameParts = parentNames[i].split(' ');
      const title = nameParts[0]; // M. or Mme.
      const firstNameRaw = nameParts.slice(-1)[0];
      return prisma.user.create({
        data: {
          login: `parent.${student.lastName.toLowerCase()}.${i}`,
          password: 'parent',
          firstName: firstNameRaw,
          lastName: student.lastName,
          role: 'parent',
          phone: student.parentPhone,
          email: `${student.lastName.toLowerCase()}.${i}@parent.fr`,
          parentId: student.id,
        }
      });
    })
  );
  console.log(`✅ Created ${parentUsers.length} parent users`);

  // Sample messages
  const sampleMessages = [
    // Messages to parents
    ...parentUsers.slice(0, 6).map((pu, i) => ({
      fromUserId: adminUser.id, toUserId: pu.id,
      subject: i % 2 === 0 ? 'Rappel de paiement scolarité' : 'Informations importantes',
      content: i % 2 === 0 
        ? 'Bonjour, nous vous rappelons que le paiement de la scolarité du 3ème trimestre est en attente. Merci de régulariser votre situation dès que possible.' 
        : 'Les vacances de printemps auront lieu du 12 au 26 avril. Bonnes vacances à toute la famille!',
      type: i % 2 === 0 ? 'relance' : 'info',
      channel: i % 3 === 0 ? 'whatsapp' : i % 3 === 1 ? 'sms' : 'app',
    })),
    // Messages from teachers to parents
    ...parentUsers.slice(0, 4).map((pu, i) => ({
      fromUserId: teacherUsers[i % teacherUsers.length].id, toUserId: pu.id,
      subject: i % 2 === 0 ? 'Note du devoir de Maths' : 'Comportement en classe',
      content: i % 2 === 0
        ? 'Bonjour, le résultat de votre enfant au dernier devoir de Mathématiques est excellent. Continuez à l\'encourager!'
        : 'Je souhaite vous informer que votre enfant a eu un très bon comportement ce mois-ci. Félicitations!',
      type: 'note',
      channel: 'app',
    })),
  ];

  await Promise.all(sampleMessages.map(m => prisma.message.create({ data: { ...m, isRead: Math.random() > 0.5 } })));
  console.log(`✅ Created ${sampleMessages.length} messages`);

  // Sample check-ins for today
  const todayStr = today.toISOString().split('T')[0];
  const checkIns = [];
  for (let i = 0; i < 15; i++) {
    const student = students[i];
    checkIns.push({
      studentId: student.id,
      type: 'arrivee',
      date: todayStr,
      time: `0${7 + Math.floor(Math.random() * 2)}:${String(Math.floor(Math.random() * 60)).padStart(2, '0')}`,
      notedById: adminUser.id,
      comment: null,
    });
  }
  await Promise.all(checkIns.map(c => prisma.studentCheckInOut.create({ data: c })));
  console.log(`✅ Created ${checkIns.length} check-in records`);

  console.log('🎉 Seeding complete!');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
