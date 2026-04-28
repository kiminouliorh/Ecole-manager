'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  FileText,
  Plus,
  Trophy,
  TrendingUp,
  Download,
  X,
  Award,
  Calendar,
  AlertTriangle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';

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

interface Bulletin {
  student: { firstName: string; lastName: string; dateOfBirth: string | null; class: string; level: string };
  trimester: number;
  schoolYear: string;
  subjectAverages: {
    subject: string;
    coefficient: number;
    average: number | null;
    grades: { score: number; maxScore: number; examType: string; date: string }[];
  }[];
  generalAverage: number | null;
  rank: number;
  totalInClass: number;
  appreciation: string;
  attendanceSummary: { total: number; present: number; absent: number; late: number };
}

export function Grades() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [grades, setGrades] = useState<Grade[]>([]);
  const [loading, setLoading] = useState(true);
  const [classId, setClassId] = useState('');
  const [trimester, setTrimester] = useState('1');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [bulletinOpen, setBulletinOpen] = useState(false);
  const [bulletin, setBulletin] = useState<Bulletin | null>(null);
  const [bulletinLoading, setBulletinLoading] = useState(false);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [form, setForm] = useState({
    studentId: '',
    subjectId: '',
    score: '',
    examType: 'Devoir',
    date: new Date().toISOString().split('T')[0],
    comment: '',
  });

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
      if (subjectsRes.ok) setSubjects(await subjectsRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const fetchGrades = useCallback(async () => {
    if (!classId) return;
    try {
      const params = new URLSearchParams({ classId, trimester });
      const res = await fetch(`/api/grades?${params}`);
      if (res.ok) setGrades(await res.json());
    } catch (e) {
      console.error(e);
    }
  }, [classId, trimester]);

  const fetchStudents = useCallback(async () => {
    if (!classId) return;
    try {
      const res = await fetch(`/api/students?classId=${classId}`);
      if (res.ok) {
        const s = await res.json();
        setStudents(s);
        if (!selectedStudentId && s.length > 0) setSelectedStudentId(s[0].id);
      }
    } catch (e) {
      console.error(e);
    }
  }, [classId, selectedStudentId]);

  useEffect(() => {
    if (classId) {
      fetchGrades();
      fetchStudents();
    }
  }, [classId, trimester, fetchGrades, fetchStudents]);

  const handleAddGrade = async () => {
    if (!form.studentId || !form.subjectId || !form.score) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    try {
      const res = await fetch('/api/grades', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          score: parseFloat(form.score),
          maxScore: 20,
          trimester: parseInt(trimester),
        }),
      });
      if (res.ok) {
        toast.success('Note ajoutée');
        setAddDialogOpen(false);
        setForm({ studentId: selectedStudentId, subjectId: '', score: '', examType: 'Devoir', date: new Date().toISOString().split('T')[0], comment: '' });
        fetchGrades();
      }
    } catch {
      toast.error('Erreur lors de l\'ajout');
    }
  };

  const generateBulletin = async (studentId: string) => {
    setBulletinLoading(true);
    setBulletinOpen(true);
    try {
      const res = await fetch(`/api/bulletin?studentId=${studentId}&trimester=${trimester}`);
      if (res.ok) {
        setBulletin(await res.json());
      } else {
        toast.error('Erreur lors de la génération');
        setBulletinOpen(false);
      }
    } catch {
      toast.error('Erreur serveur');
      setBulletinOpen(false);
    } finally {
      setBulletinLoading(false);
    }
  };

  // Build grade matrix
  const studentMap = new Map<string, Student>();
  students.forEach(s => studentMap.set(s.id, s));
  const subjectMap = new Map<string, Subject>();
  subjects.forEach(s => subjectMap.set(s.id, s));

  const getStudentSubjectGrade = (studentId: string, subjectId: string): Grade[] => {
    return grades.filter(g => g.studentId === studentId && g.subjectId === subjectId);
  };

  const getStudentSubjectAvg = (studentId: string, subjectId: string): number | null => {
    const sg = getStudentSubjectGrade(studentId, subjectId);
    return sg.length > 0 ? sg.reduce((sum, g) => sum + g.score, 0) / sg.length : null;
  };

  const getWeightedAvg = (studentId: string): number | null => {
    let totalWeighted = 0;
    let totalCoeff = 0;
    subjects.forEach(sub => {
      const avg = getStudentSubjectAvg(studentId, sub.id);
      if (avg !== null) {
        totalWeighted += avg * sub.coefficient;
        totalCoeff += sub.coefficient;
      }
    });
    return totalCoeff > 0 ? totalWeighted / totalCoeff : null;
  };

  // Rankings
  const rankings = students.map(s => ({
    id: s.id,
    name: `${s.lastName} ${s.firstName}`,
    average: getWeightedAvg(s.id) || 0,
  })).sort((a, b) => b.average - a.average);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-3"><Skeleton className="h-10 w-44" /><Skeleton className="h-10 w-36" /></div>
        <Card><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Notes & Bulletins</h2>
          <p className="text-gray-500 text-sm mt-1">Gestion des notes par classe et trimestre</p>
        </div>
        <Button onClick={() => {
          setForm({ ...form, studentId: selectedStudentId });
          setAddDialogOpen(true);
        }} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
          <Plus className="h-4 w-4" />
          Ajouter une Note
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={classId} onValueChange={(v) => { setClassId(v); setSelectedStudentId(''); }}>
              <SelectTrigger className="w-full sm:w-48">
                <BookOpen className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Choisir une classe" />
              </SelectTrigger>
              <SelectContent>
                {classes.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Select value={trimester} onValueChange={setTrimester}>
              <SelectTrigger className="w-full sm:w-40">
                <Calendar className="h-4 w-4 mr-2" />
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Trimestre 1</SelectItem>
                <SelectItem value="2">Trimestre 2</SelectItem>
                <SelectItem value="3">Trimestre 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {classId && (
        <>
          {/* Subject Averages Summary */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {subjects.map(sub => {
              const allAvgs = students.map(s => getStudentSubjectAvg(s.id, sub.id)).filter((a): a is number => a !== null);
              const classAvg = allAvgs.length > 0 ? allAvgs.reduce((s, a) => s + a, 0) / allAvgs.length : 0;
              return (
                <Card key={sub.id}>
                  <CardContent className="p-3">
                    <p className="text-xs text-gray-500 truncate">{sub.name}</p>
                    <p className="text-xl font-bold text-gray-900 mt-1">
                      {classAvg > 0 ? classAvg.toFixed(1) : '-'}
                    </p>
                    <p className="text-xs text-gray-400">Coeff. {sub.coefficient}</p>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Rankings */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <Trophy className="h-4 w-4 text-amber-500" />
                Classement
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
                {rankings.slice(0, 12).map((r, i) => (
                  <div key={r.id} className={`p-2 rounded-lg text-center ${i < 3 ? 'bg-amber-50 border border-amber-200' : 'bg-gray-50'}`}>
                    <span className="text-xs font-bold text-gray-400">#{i + 1}</span>
                    <p className="text-sm font-medium text-gray-900 truncate">{r.name}</p>
                    <p className="text-lg font-bold text-emerald-600">{r.average > 0 ? r.average.toFixed(1) : '-'}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Grade Table */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-base font-semibold">Détail des Notes</CardTitle>
            </CardHeader>
            <CardContent className="p-0">
              <div className="overflow-x-auto max-h-96 overflow-y-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50/50 sticky top-0">
                      <TableHead className="sticky left-0 bg-gray-50 z-10 min-w-40">Élève</TableHead>
                      {subjects.map(sub => (
                        <TableHead key={sub.id} className="text-center min-w-24">
                          <span className="block text-xs truncate max-w-24">{sub.name}</span>
                        </TableHead>
                      ))}
                      <TableHead className="text-center bg-emerald-50 sticky right-0 z-10 min-w-24">Moyenne</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => {
                      const wAvg = getWeightedAvg(student.id);
                      return (
                        <TableRow key={student.id} className="hover:bg-gray-50/50">
                          <TableCell className="sticky left-0 bg-white z-10 font-medium text-sm whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {student.lastName} {student.firstName}
                              <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => generateBulletin(student.id)} title="Bulletin">
                                <FileText className="h-3 w-3" />
                              </Button>
                            </div>
                          </TableCell>
                          {subjects.map(sub => {
                            const avg = getStudentSubjectAvg(student.id, sub.id);
                            return (
                              <TableCell key={sub.id} className="text-center text-sm">
                                {avg !== null ? (
                                  <span className={`inline-block px-2 py-0.5 rounded text-xs font-bold ${avg >= 14 ? 'bg-emerald-100 text-emerald-700' : avg >= 10 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                                    {avg.toFixed(1)}
                                  </span>
                                ) : (
                                  <span className="text-gray-300">-</span>
                                )}
                              </TableCell>
                            );
                          })}
                          <TableCell className="text-center sticky right-0 bg-white z-10">
                            {wAvg !== null ? (
                              <span className="inline-block px-3 py-1 rounded-lg text-sm font-bold bg-emerald-600 text-white">
                                {wAvg.toFixed(2)}
                              </span>
                            ) : (
                              <span className="text-gray-300">-</span>
                            )}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Add Grade Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Ajouter une Note</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Élève *</Label>
              <Select value={form.studentId} onValueChange={(v) => setForm({ ...form, studentId: v })}>
                <SelectTrigger><SelectValue placeholder="Choisir un élève" /></SelectTrigger>
                <SelectContent>
                  {students.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.lastName} {s.firstName}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Matière *</Label>
                <Select value={form.subjectId} onValueChange={(v) => setForm({ ...form, subjectId: v })}>
                  <SelectTrigger><SelectValue placeholder="Matière" /></SelectTrigger>
                  <SelectContent>
                    {subjects.map(s => (
                      <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Type d&apos;examen</Label>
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
                <Input type="number" min="0" max="20" step="0.5" value={form.score} onChange={(e) => setForm({ ...form, score: e.target.value })} placeholder="0 - 20" />
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Commentaire</Label>
              <Input value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Commentaire optionnel" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleAddGrade} className="bg-emerald-600 hover:bg-emerald-700 text-white">Ajouter</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Bulletin Dialog */}
      <Dialog open={bulletinOpen} onOpenChange={setBulletinOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {bulletinLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
              <span className="ml-3 text-gray-500">Génération du bulletin...</span>
            </div>
          ) : bulletin ? (
            <div className="space-y-0">
              {/* Bulletin Header */}
              <div className="text-center border-b border-gray-200 pb-4 mb-4">
                <h2 className="text-lg font-bold text-emerald-700">ÉCOLE MANAGER</h2>
                <p className="text-sm text-gray-500">Bulletin de Notes — {bulletin.schoolYear}</p>
                <p className="text-sm font-semibold text-gray-700 mt-2">
                  Trimestre {bulletin.trimester}
                </p>
              </div>

              {/* Student Info */}
              <div className="grid grid-cols-2 gap-4 mb-4 p-3 bg-gray-50 rounded-lg text-sm">
                <div>
                  <span className="text-gray-500">Élève :</span>{' '}
                  <strong>{bulletin.student.lastName} {bulletin.student.firstName}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Classe :</span>{' '}
                  <strong>{bulletin.student.class}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Né(e) le :</span>{' '}
                  <strong>{bulletin.student.dateOfBirth || 'N/A'}</strong>
                </div>
                <div>
                  <span className="text-gray-500">Rang :</span>{' '}
                  <strong>{bulletin.rank} / {bulletin.totalInClass}</strong>
                </div>
              </div>

              {/* Grades Table */}
              <div className="border rounded-lg overflow-hidden mb-4">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-emerald-600 text-white">
                      <th className="text-left p-2 font-medium">Matière</th>
                      <th className="text-center p-2 font-medium">Coeff.</th>
                      <th className="text-center p-2 font-medium">Notes</th>
                      <th className="text-center p-2 font-medium">Moyenne</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulletin.subjectAverages.map((sa, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-2 font-medium">{sa.subject}</td>
                        <td className="text-center p-2">{sa.coefficient}</td>
                        <td className="text-center p-2 text-xs">
                          {sa.grades.length > 0 ? (
                            sa.grades.map((g, gi) => (
                              <span key={gi} className={`inline-block px-1.5 py-0.5 rounded mr-1 ${g.score >= 10 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'}`}>
                                {g.score}
                              </span>
                            ))
                          ) : (
                            <span className="text-gray-300">-</span>
                          )}
                        </td>
                        <td className="text-center p-2 font-bold">
                          {sa.average !== null ? (
                            <span className={sa.average >= 14 ? 'text-emerald-600' : sa.average >= 10 ? 'text-amber-600' : 'text-red-600'}>
                              {sa.average.toFixed(2)}
                            </span>
                          ) : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-emerald-50 font-bold">
                      <td className="p-2">Moyenne Générale</td>
                      <td></td>
                      <td></td>
                      <td className="text-center p-2 text-emerald-700 text-lg">
                        {bulletin.generalAverage !== null ? bulletin.generalAverage.toFixed(2) : '-'}
                      </td>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* Appreciation */}
              <div className="flex items-center gap-2 p-3 rounded-lg bg-amber-50 border border-amber-200 mb-4">
                <Award className="h-5 w-5 text-amber-600 shrink-0" />
                <div>
                  <p className="text-xs text-gray-500">Appréciation</p>
                  <p className="font-semibold text-amber-700">{bulletin.appreciation}</p>
                </div>
              </div>

              {/* Attendance Summary */}
              <div className="flex items-center gap-2 p-3 rounded-lg bg-gray-50 mb-4">
                <Calendar className="h-4 w-4 text-gray-400 shrink-0" />
                <p className="text-sm text-gray-600">
                  Absences: <strong>{bulletin.attendanceSummary.absent}</strong> · Retards: <strong>{bulletin.attendanceSummary.late}</strong> · Jours: <strong>{bulletin.attendanceSummary.total}</strong>
                </p>
              </div>

              {/* Footer */}
              <div className="border-t pt-4 grid grid-cols-2 gap-8 text-center">
                <div>
                  <div className="border-t border-gray-300 pt-2 mt-8">
                    <p className="text-sm text-gray-500">Signature du Professeur</p>
                  </div>
                </div>
                <div>
                  <div className="border-t border-gray-300 pt-2 mt-8">
                    <p className="text-sm text-gray-500">Signature du Parent</p>
                  </div>
                </div>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
