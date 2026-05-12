'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  CalendarCheck,
  Menu,
  X,
  School,
  LogOut,
  Save,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Clock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Separator } from '@/components/ui/separator';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface User {
  id: string;
  login: string;
  firstName: string;
  lastName: string;
  role: string;
  phone: string | null;
  email: string | null;
  teacherId: string | null;
  teacher?: { id: string; firstName: string; lastName: string; subject: string | null } | null;
}

interface TeacherAppProps {
  user: User;
  onLogout: () => void;
}

interface Classe {
  id: string;
  name: string;
  level: string;
}

interface Subject {
  id: string;
  name: string;
  code: string | null;
  coefficient: number;
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  classe: { id: string; name: string };
}

interface Grade {
  id: string;
  studentId: string;
  subjectId: string;
  trimester: number;
  examType: string;
  score: number;
  maxScore: number;
  date: string;
  comment: string | null;
  student: { firstName: string; lastName: string; classe: { name: string } };
  subject: { name: string; code: string | null; coefficient: number };
}

interface TimetableSlot {
  id: string;
  classId: string;
  teacherId: string | null;
  subjectId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string | null;
  classe: { name: string };
  subject: { name: string; code: string | null };
}

type TabId = 'dashboard' | 'grades' | 'attendance';

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: 'grades', label: 'Saisie des Notes', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'attendance', label: 'Appel (Présences)', icon: <CalendarCheck className="h-5 w-5" /> },
];

const DAYS = ['', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi'];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function TeacherApp({ user, onLogout }: TeacherAppProps) {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const teacherSubject = user.teacher?.subject || '';

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <TeacherDashboard user={user} onTabChange={(t) => { setActiveTab(t as TabId); setMobileOpen(false); }} />;
      case 'grades': return <TeacherGrades user={user} />;
      case 'attendance': return <TeacherAttendance user={user} />;
      default: return <TeacherDashboard user={user} onTabChange={(t) => { setActiveTab(t as TabId); setMobileOpen(false); }} />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile hamburger */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg bg-white shadow-md md:hidden"
        aria-label="Ouvrir le menu"
      >
        <Menu className="h-5 w-5 text-gray-700" />
      </button>

      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 z-40 md:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed top-0 left-0 h-full z-40 w-64 bg-white border-r border-gray-200 shadow-lg',
          'transform transition-transform duration-300 ease-in-out',
          'md:translate-x-0 md:static md:shadow-none',
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-violet-600 text-white">
                <School className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">PORTAIL</h1>
                <p className="text-xs font-semibold text-violet-600 tracking-wider">ENSEIGNANT</p>
              </div>
            </div>
            <button onClick={() => setMobileOpen(false)} className="p-1 rounded-md hover:bg-gray-100 md:hidden">
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((nav) => (
              <button
                key={nav.id}
                onClick={() => { setActiveTab(nav.id); setMobileOpen(false); }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  activeTab === nav.id
                    ? 'bg-violet-50 text-violet-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <span className={cn(activeTab === nav.id ? 'text-violet-500' : 'text-gray-400')}>
                  {nav.icon}
                </span>
                {nav.label}
              </button>
            ))}
          </nav>

          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-violet-100 flex items-center justify-center">
                <span className="text-sm font-bold text-violet-700">
                  {user.firstName[0]}{user.lastName[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-gray-500 truncate">{teacherSubject}</p>
              </div>
            </div>
            <Button variant="outline" className="w-full text-red-600 hover:bg-red-50 hover:text-red-700" onClick={onLogout}>
              <LogOut className="h-4 w-4 mr-2" />
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen">
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3">
            <div className="flex items-center gap-3 pl-12 md:pl-0">
              <h2 className="text-lg font-semibold text-gray-900">
                {navItems.find(n => n.id === activeTab)?.label}
              </h2>
            </div>
            <span className="text-xs text-gray-400 hidden sm:block">
              {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </span>
          </div>
        </header>

        <div className="p-4 sm:p-6 lg:p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {renderContent()}
            </motion.div>
          </AnimatePresence>
        </div>

        <footer className="border-t border-gray-200 bg-white mt-auto">
          <div className="px-4 sm:px-6 py-4 text-center">
            <p className="text-xs text-gray-400">ÉCOLE MANAGER © {new Date().getFullYear()} — Portail Enseignant</p>
          </div>
        </footer>
      </main>
    </div>
  );
}

/* ======================== TEACHER DASHBOARD ======================== */
function TeacherDashboard({ user, onTabChange }: { user: User; onTabChange: (tab: string) => void }) {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [slots, setSlots] = useState<TimetableSlot[]>([]);
  const [recentGrades, setRecentGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetch() {
      try {
        const [classesRes, slotsRes, gradesRes] = await Promise.all([
          fetch('/api/classes'),
          fetch('/api/timetable'),
          fetch('/api/grades'),
        ]);
        if (classesRes.ok) setClasses(await classesRes.json());
        if (slotsRes.ok) {
          const all: TimetableSlot[] = await slotsRes.json();
          setSlots(all.filter(s => s.teacherId === user.teacherId));
        }
        if (gradesRes.ok) {
          const all: Grade[] = await gradesRes.json();
          setRecentGrades(all.slice(-8).reverse());
        }
      } catch {} finally { setLoading(false); }
    }
    fetch();
  }, [user.teacherId]);

  const today = new Date().getDay();
  const todaySlots = slots.filter(s => s.dayOfWeek === today).sort((a, b) => a.startTime.localeCompare(b.startTime));

  const assignedClasses = [...new Map(slots.map(s => [s.classId, { id: s.classId, name: s.classe.name, level: '' }])).values()];

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h2 className="text-2xl font-bold text-gray-900">Bonjour, {user.firstName} {user.lastName}</h2>
        <p className="text-gray-500 mt-1">{user.teacher?.subject || 'Enseignant'}</p>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <motion.div variants={item}>
          <Card><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-violet-700">{assignedClasses.length}</p>
            <p className="text-xs text-gray-500">Classes</p>
          </CardContent></Card>
        </motion.div>
        <motion.div variants={item}>
          <Card><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-violet-700">{todaySlots.length}</p>
            <p className="text-xs text-gray-500">Cours aujourd&apos;hui</p>
          </CardContent></Card>
        </motion.div>
        <motion.div variants={item}>
          <Card><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-violet-700">{slots.length}</p>
            <p className="text-xs text-gray-500">Créneaux/sem</p>
          </CardContent></Card>
        </motion.div>
        <motion.div variants={item}>
          <Card><CardContent className="p-4 text-center">
            <p className="text-2xl font-bold text-violet-700">{recentGrades.length}</p>
            <p className="text-xs text-gray-500">Dernières notes</p>
          </CardContent></Card>
        </motion.div>
      </div>

      {/* Today's Schedule */}
      <motion.div variants={item}>
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Clock className="h-4 w-4 text-violet-600" />
                Emploi du jour
              </CardTitle>
              <Badge variant="secondary">{DAYS[today]}</Badge>
            </div>
          </CardHeader>
          <CardContent>
            {todaySlots.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Aucun cours aujourd&apos;hui</p>
            ) : (
              <div className="space-y-2">
                {todaySlots.map(slot => (
                  <div key={slot.id} className="flex items-center gap-3 p-3 rounded-lg bg-gray-50">
                    <div className="text-sm font-mono text-gray-500 w-24">{slot.startTime}-{slot.endTime}</div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{slot.subject.name}</p>
                      <p className="text-xs text-gray-500">{slot.classe.name} — {slot.room}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Quick Actions */}
      <div className="grid grid-cols-2 gap-3">
        <motion.button variants={item} whileHover={{ scale: 1.02 }} onClick={() => onTabChange('grades')}
          className="p-4 rounded-xl border border-gray-200 hover:border-violet-300 text-center transition-colors cursor-pointer">
          <div className="mx-auto w-10 h-10 rounded-lg flex items-center justify-center bg-violet-50 text-violet-600">
            <BookOpen className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium mt-2">Saisir des notes</p>
        </motion.button>
        <motion.button variants={item} whileHover={{ scale: 1.02 }} onClick={() => onTabChange('attendance')}
          className="p-4 rounded-xl border border-gray-200 hover:border-violet-300 text-center transition-colors cursor-pointer">
          <div className="mx-auto w-10 h-10 rounded-lg flex items-center justify-center bg-violet-50 text-violet-600">
            <CalendarCheck className="h-5 w-5" />
          </div>
          <p className="text-sm font-medium mt-2">Faire l&apos;appel</p>
        </motion.button>
      </div>
    </motion.div>
  );
}

/* ======================== TEACHER GRADES ======================== */
function TeacherGrades({ user }: { user: User }) {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [classId, setClassId] = useState('');
  const [trimester, setTrimester] = useState('1');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [form, setForm] = useState({
    studentId: '', subjectId: '', score: '', examType: 'Devoir',
    date: new Date().toISOString().split('T')[0], comment: '',
  });

  const teacherSubject = user.teacher?.subject;

  const fetchData = useCallback(async () => {
    try {
      const [classesRes, subjectsRes] = await Promise.all([
        fetch('/api/classes'),
        fetch('/api/subjects'),
      ]);
      if (classesRes.ok) {
        const c = await classesRes.json();
        setClasses(c);
        if (!classId && c.length > 0) setClassId(c[0].id);
      }
      if (subjectsRes.ok) {
        const s = await subjectsRes.json();
        setSubjects(teacherSubject ? s.filter(sub => sub.name === teacherSubject) : s);
      }
    } catch {} finally { setLoading(false); }
  }, [classId, teacherSubject]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (!classId) return;
    async function fetchStudents() {
      try {
        const res = await fetch(`/api/students?classId=${classId}`);
        if (res.ok) setStudents(await res.json());
      } catch {}
    }
    fetchStudents();
  }, [classId]);

  useEffect(() => {
    if (!classId) return;
    async function fetchGrades() {
      try {
        const res = await fetch(`/api/grades?classId=${classId}&trimester=${trimester}`);
        if (res.ok) setGrades(await res.json());
      } catch {}
    }
    fetchGrades();
  }, [classId, trimester]);

  const handleAddGrade = async () => {
    if (!form.studentId || !form.subjectId || !form.score) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    try {
      const res = await fetch('/api/grades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, score: parseFloat(form.score), maxScore: 20, trimester: parseInt(trimester) }),
      });
      if (res.ok) {
        toast.success('Note ajoutée');
        setAddDialogOpen(false);
        setForm({ studentId: '', subjectId: subjects[0]?.id || '', score: '', examType: 'Devoir', date: new Date().toISOString().split('T')[0], comment: '' });
        const gradesRes = await fetch(`/api/grades?classId=${classId}&trimester=${trimester}`);
        if (gradesRes.ok) setGrades(await gradesRes.json());
      }
    } catch { toast.error('Erreur'); }
  };

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Saisie des Notes</h2>
          <p className="text-gray-500 text-sm mt-1">{teacherSubject || 'Toutes matières'}</p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)} className="bg-violet-600 hover:bg-violet-700 text-white gap-2">
          <Plus className="h-4 w-4" /> Ajouter une Note
        </Button>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={classId} onValueChange={(v) => { setClassId(v); }}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Classe" /></SelectTrigger>
              <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
            <Select value={trimester} onValueChange={setTrimester}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Trimestre 1</SelectItem>
                <SelectItem value="2">Trimestre 2</SelectItem>
                <SelectItem value="3">Trimestre 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Notes saisies</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50 sticky top-0">
                  <TableHead>Élève</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Matière</TableHead>
                  <TableHead className="text-center">Note</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-gray-500">Aucune note</TableCell></TableRow>
                ) : (
                  grades.map(g => (
                    <TableRow key={g.id} className="hover:bg-gray-50/50">
                      <TableCell className="font-medium text-sm">{g.student.firstName} {g.student.lastName}</TableCell>
                      <TableCell className="text-sm">{g.date}</TableCell>
                      <TableCell><Badge variant="secondary">{g.examType}</Badge></TableCell>
                      <TableCell className="text-sm">{g.subject.name}</TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-sm font-bold ${g.score >= 14 ? 'bg-emerald-100 text-emerald-700' : g.score >= 10 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                          {g.score}/{g.maxScore}
                        </span>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Add Grade Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent>
          <DialogHeader><DialogTitle>Ajouter une Note</DialogTitle></DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Élève *</Label>
              <Select value={form.studentId} onValueChange={(v) => setForm({ ...form, studentId: v })}>
                <SelectTrigger><SelectValue placeholder="Choisir" /></SelectTrigger>
                <SelectContent>{students.map(s => <SelectItem key={s.id} value={s.id}>{s.lastName} {s.firstName}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Matière *</Label>
                <Select value={form.subjectId} onValueChange={(v) => setForm({ ...form, subjectId: v })}>
                  <SelectTrigger><SelectValue placeholder="Matière" /></SelectTrigger>
                  <SelectContent>{subjects.map(s => <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>)}</SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.examType} onValueChange={(v) => setForm({ ...form, examType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Devoir">Devoir</SelectItem>
                    <SelectItem value="Examen">Examen</SelectItem>
                    <SelectItem value="Contrôle">Contrôle</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Note / 20 *</Label>
                <Input type="number" min="0" max="20" step="0.5" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleAddGrade} className="bg-violet-600 hover:bg-violet-700 text-white">Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

/* ======================== TEACHER ATTENDANCE ======================== */
function TeacherAttendance({ user }: { user: User }) {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classId, setClassId] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, string>>({});

  const fetchData = useCallback(async () => {
    try {
      const [classesRes, todayRes] = await Promise.all([
        fetch('/api/classes'),
        fetch(`/api/attendance?date=${selectedDate}`),
      ]);
      if (classesRes.ok) {
        const c = await classesRes.json();
        setClasses(c);
        if (!classId && c.length > 0) setClassId(c[0].id);
      }
      if (todayRes.ok) {
        const records = await todayRes.json();
        const map: Record<string, string> = {};
        records.forEach((r: { studentId: string; status: string }) => { map[r.studentId] = r.status; });
        setAttendanceMap(map);
      }
    } catch {} finally { setLoading(false); }
  }, [classId, selectedDate]);

  useEffect(() => { fetchData(); }, [fetchData]);

  useEffect(() => {
    if (!classId) return;
    async function fetchStudents() {
      try {
        const res = await fetch(`/api/students?classId=${classId}`);
        if (res.ok) setStudents(await res.json());
      } catch {}
    }
    fetchStudents();
  }, [classId]);

  const handleStatusChange = (studentId: string, status: string) => {
    setAttendanceMap(prev => ({ ...prev, [studentId]: status }));
  };

  const handleBulkSet = (status: string) => {
    const updated = { ...attendanceMap };
    students.forEach(s => { updated[s.id] = status; });
    setAttendanceMap(updated);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const records = students.map(s => ({
        studentId: s.id,
        date: selectedDate,
        status: attendanceMap[s.id] || 'présent',
      }));
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(records),
      });
      if (res.ok) toast.success('Appel enregistré');
      else toast.error("Erreur lors de l'enregistrement");
    } catch { toast.error('Erreur serveur'); }
    finally { setSaving(false); }
  };

  const presentCount = students.filter(s => (attendanceMap[s.id] || 'présent') === 'présent').length;
  const absentCount = students.filter(s => attendanceMap[s.id] === 'absent').length;
  const lateCount = students.filter(s => attendanceMap[s.id] === 'retard').length;

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'présent': return 'bg-emerald-100 text-emerald-700';
      case 'absent': return 'bg-red-100 text-red-700';
      case 'retard': return 'bg-amber-100 text-amber-700';
      default: return 'bg-emerald-100 text-emerald-700';
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Appel (Présences)</h2>
        <p className="text-gray-500 text-sm mt-1">Marquez la présence des élèves</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Classe" /></SelectTrigger>
              <SelectContent>{classes.map(c => <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>)}</SelectContent>
            </Select>
            <Input type="date" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} className="w-full sm:w-44" />
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="border-emerald-200"><CardContent className="p-3 text-center">
          <CheckCircle2 className="h-5 w-5 text-emerald-600 mx-auto mb-1" />
          <p className="text-2xl font-bold text-emerald-700">{presentCount}</p><p className="text-xs text-gray-500">Présents</p>
        </CardContent></Card>
        <Card className="border-red-200"><CardContent className="p-3 text-center">
          <XCircle className="h-5 w-5 text-red-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-red-600">{absentCount}</p><p className="text-xs text-gray-500">Absents</p>
        </CardContent></Card>
        <Card className="border-amber-200"><CardContent className="p-3 text-center">
          <AlertTriangle className="h-5 w-5 text-amber-500 mx-auto mb-1" />
          <p className="text-2xl font-bold text-amber-600">{lateCount}</p><p className="text-xs text-gray-500">Retards</p>
        </CardContent></Card>
      </div>

      {/* Bulk Actions */}
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" size="sm" onClick={() => handleBulkSet('présent')} className="text-emerald-600 border-emerald-300">
          <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Tous présents
        </Button>
        <Button variant="outline" size="sm" onClick={() => handleBulkSet('absent')} className="text-red-600 border-red-300">
          <XCircle className="h-3.5 w-3.5 mr-1" /> Tous absents
        </Button>
        <Button onClick={handleSave} disabled={saving} className="bg-violet-600 hover:bg-violet-700 text-white ml-auto">
          <Save className="h-4 w-4 mr-1" />{saving ? 'Enregistrement...' : 'Enregistrer'}
        </Button>
      </div>

      {/* Student List */}
      <Card>
        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/50">
                <TableHead>Nom</TableHead>
                <TableHead className="text-center">Statut</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.length === 0 ? (
                <TableRow><TableCell colSpan={2} className="text-center py-8 text-gray-500">Aucun élève</TableCell></TableRow>
              ) : (
                students.map((student) => (
                  <TableRow key={student.id} className="hover:bg-gray-50/50">
                    <TableCell className="font-medium">{student.lastName} {student.firstName}</TableCell>
                    <TableCell>
                      <div className="flex items-center justify-center gap-1">
                        {(['présent', 'absent', 'retard'] as const).map((status) => (
                          <Button
                            key={status}
                            variant="ghost"
                            size="sm"
                            onClick={() => handleStatusChange(student.id, status)}
                            className={`px-3 py-1 text-xs font-medium rounded-full transition-all ${
                              (attendanceMap[student.id] || 'présent') === status
                                ? getStatusColor(status)
                                : 'bg-gray-100 text-gray-400 hover:bg-gray-200'
                            }`}
                          >
                            {status === 'présent' ? 'Présent' : status === 'absent' ? 'Absent' : 'Retard'}
                          </Button>
                        ))}
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </motion.div>
  );
}
