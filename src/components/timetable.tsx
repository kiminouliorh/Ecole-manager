'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Plus,
  Edit2,
  Trash2,
  Filter,
  ChevronLeft,
  ChevronRight,
  Save,
  X,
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
import { toast } from 'sonner';

interface Classe {
  id: string;
  name: string;
}

interface Teacher {
  id: string;
  firstName: string;
  lastName: string;
  subject: string | null;
}

interface Subject {
  id: string;
  name: string;
  code: string | null;
}

interface Slot {
  id: string;
  classId: string;
  teacherId: string | null;
  subjectId: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  room: string | null;
  classe: { name: string };
  teacher: { firstName: string; lastName: string } | null;
  subject: { name: string; code: string | null };
}

const DAYS = [
  { value: 1, label: 'Lundi' },
  { value: 2, label: 'Mardi' },
  { value: 3, label: 'Mercredi' },
  { value: 4, label: 'Jeudi' },
  { value: 5, label: 'Vendredi' },
];

const TIME_SLOTS = [
  '08:00', '09:00', '10:00', '11:00', '12:00',
  '13:00', '14:00', '15:00', '16:00', '17:00',
];

const SUBJECT_COLORS: Record<string, string> = {
  'Mathématiques': 'bg-emerald-100 text-emerald-800 border-emerald-200',
  'Français': 'bg-sky-100 text-sky-800 border-sky-200',
  'Anglais': 'bg-violet-100 text-violet-800 border-violet-200',
  'Histoire-Géo': 'bg-amber-100 text-amber-800 border-amber-200',
  'Physique-Chimie': 'bg-rose-100 text-rose-800 border-rose-200',
  'SVT': 'bg-lime-100 text-lime-800 border-lime-200',
  'EPS': 'bg-orange-100 text-orange-800 border-orange-200',
  'Arts': 'bg-pink-100 text-pink-800 border-pink-200',
};

const DEFAULT_COLOR = 'bg-gray-100 text-gray-800 border-gray-200';

export function Timetable() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [classId, setClassId] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingSlot, setEditingSlot] = useState<Slot | null>(null);
  const [deleteDialog, setDeleteDialog] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState({
    classId: '',
    teacherId: '',
    subjectId: '',
    dayOfWeek: 1,
    startTime: '08:00',
    endTime: '09:00',
    room: '',
  });

  const fetchInitial = useCallback(async () => {
    try {
      const [classesRes, teachersRes, subjectsRes] = await Promise.all([
        fetch('/api/classes'),
        fetch('/api/teachers'),
        fetch('/api/subjects'),
      ]);
      if (classesRes.ok) {
        const c = await classesRes.json();
        setClasses(c);
        if (!classId && c.length > 0) {
          setClassId(c[0].id);
          setForm(prev => ({ ...prev, classId: c[0].id }));
        }
      }
      if (teachersRes.ok) setTeachers(await teachersRes.json());
      if (subjectsRes.ok) setSubjects(await subjectsRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [classId]);

  useEffect(() => { fetchInitial(); }, [fetchInitial]);

  const fetchSlots = useCallback(async () => {
    if (!classId) return;
    try {
      const res = await fetch(`/api/timetable?classId=${classId}`);
      if (res.ok) setSlots(await res.json());
    } catch (e) {
      console.error(e);
    }
  }, [classId]);

  useEffect(() => { if (classId) fetchSlots(); }, [classId, fetchSlots]);

  const openCreate = () => {
    setEditingSlot(null);
    setForm({ classId, teacherId: '', subjectId: '', dayOfWeek: 1, startTime: '08:00', endTime: '09:00', room: '' });
    setDialogOpen(true);
  };

  const openEdit = (slot: Slot) => {
    setEditingSlot(slot);
    setForm({
      classId: slot.classId,
      teacherId: slot.teacherId || '',
      subjectId: slot.subjectId,
      dayOfWeek: slot.dayOfWeek,
      startTime: slot.startTime,
      endTime: slot.endTime,
      room: slot.room || '',
    });
    setDialogOpen(true);
  };

  const handleSubmit = async () => {
    if (!form.subjectId || !form.classId) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    try {
      const body = {
        ...form,
        teacherId: form.teacherId || null,
      };
      const url = editingSlot ? '/api/timetable' : '/api/timetable';
      const method = editingSlot ? 'PUT' : 'POST';
      const payload = editingSlot ? { id: editingSlot.id, ...body } : body;
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editingSlot ? 'Créneau modifié' : 'Créneau ajouté');
        setDialogOpen(false);
        fetchSlots();
      }
    } catch {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      const res = await fetch(`/api/timetable?id=${deleteId}`, { method: 'DELETE' });
      if (res.ok) {
        toast.success('Créneau supprimé');
        setDeleteDialog(false);
        fetchSlots();
      }
    } catch {
      toast.error('Erreur');
    }
  };

  // Build grid
  const getSlotForTime = (day: number, time: string) => {
    return slots.find(s => s.dayOfWeek === day && s.startTime === time);
  };

  const getColor = (subjectName: string) => {
    return SUBJECT_COLORS[subjectName] || DEFAULT_COLOR;
  };

  const selectedClass = classes.find(c => c.id === classId);

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-10 w-44" />
        <Card><CardContent className="p-4"><Skeleton className="h-96 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Emploi du Temps</h2>
          <p className="text-gray-500 text-sm mt-1">Planification hebdomadaire par classe</p>
        </div>
        <Button onClick={openCreate} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
          <Plus className="h-4 w-4" />
          Ajouter un Créneau
        </Button>
      </div>

      {/* Class Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={classId} onValueChange={setClassId}>
              <SelectTrigger className="w-full sm:w-48">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Choisir une classe" />
              </SelectTrigger>
              <SelectContent>
                {classes.map(c => (
                  <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedClass && (
              <div className="flex items-center gap-2 text-sm text-gray-500">
                <Clock className="h-4 w-4" />
                {slots.length} créneaux cette semaine
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Timetable Grid */}
      {classId && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold">
              Semaine — {selectedClass?.name}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-2">
            <div className="overflow-x-auto">
              <div className="min-w-[800px]">
                {/* Header Row */}
                <div className="grid grid-cols-6 gap-1 mb-1">
                  <div className="p-2 text-xs font-semibold text-gray-500 text-center">Heure</div>
                  {DAYS.map(day => (
                    <div key={day.value} className="p-2 text-xs font-semibold text-gray-700 text-center bg-gray-50 rounded-lg">
                      {day.label}
                    </div>
                  ))}
                </div>

                {/* Time Rows */}
                {TIME_SLOTS.filter((_, i) => i < TIME_SLOTS.length - 1).map((time, idx) => {
                  const nextTime = TIME_SLOTS[idx + 1];
                  return (
                    <div key={time} className="grid grid-cols-6 gap-1 mb-1">
                      <div className="flex items-center justify-center p-2 text-xs text-gray-500 font-medium border-r">
                        {time} - {nextTime}
                      </div>
                      {DAYS.map(day => {
                        const slot = getSlotForTime(day.value, time);
                        if (slot) {
                          return (
                            <div
                              key={`${day.value}-${time}`}
                              className={`p-2 rounded-lg border text-xs cursor-pointer hover:shadow-md transition-shadow group ${getColor(slot.subject.name)}`}
                              onClick={() => openEdit(slot)}
                            >
                              <p className="font-bold truncate">{slot.subject.name}</p>
                              <p className="text-gray-500 truncate">
                                {slot.teacher ? `${slot.teacher.lastName}` : ''}
                              </p>
                              <p className="text-gray-400 truncate">
                                {slot.room || ''}
                              </p>
                              <div className="hidden group-hover:flex gap-1 mt-1">
                                <Edit2 className="h-3 w-3" />
                                <Trash2
                                  className="h-3 w-3"
                                  onClick={(e) => { e.stopPropagation(); setDeleteId(slot.id); setDeleteDialog(true); }}
                                />
                              </div>
                            </div>
                          );
                        }
                        return (
                          <div
                            key={`${day.value}-${time}`}
                            className="p-2 rounded-lg border border-dashed border-gray-200 text-xs text-gray-300 hover:bg-gray-50 hover:text-gray-400 cursor-pointer transition-colors flex items-center justify-center"
                            onClick={() => {
                              setForm({ classId, teacherId: '', subjectId: '', dayOfWeek: day.value, startTime: time, endTime: nextTime, room: '' });
                              setEditingSlot(null);
                              setDialogOpen(true);
                            }}
                          >
                            <Plus className="h-3 w-3" />
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Legend */}
      <Card>
        <CardContent className="p-4">
          <p className="text-xs font-semibold text-gray-500 mb-2">Légende des Matières</p>
          <div className="flex flex-wrap gap-2">
            {subjects.map(sub => (
              <Badge key={sub.id} className={getColor(sub.name)}>
                {sub.name}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Add/Edit Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{editingSlot ? 'Modifier le Créneau' : 'Nouveau Créneau'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Matière *</Label>
              <Select value={form.subjectId} onValueChange={(v) => setForm({ ...form, subjectId: v })}>
                <SelectTrigger><SelectValue placeholder="Choisir une matière" /></SelectTrigger>
                <SelectContent>
                  {subjects.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Enseignant</Label>
              <Select value={form.teacherId} onValueChange={(v) => setForm({ ...form, teacherId: v })}>
                <SelectTrigger><SelectValue placeholder="Choisir un enseignant" /></SelectTrigger>
                <SelectContent>
                  {teachers.map(t => (
                    <SelectItem key={t.id} value={t.id}>{t.lastName} {t.firstName} ({t.subject || ''})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-3 gap-3">
              <div className="space-y-2">
                <Label>Jour</Label>
                <Select value={String(form.dayOfWeek)} onValueChange={(v) => setForm({ ...form, dayOfWeek: parseInt(v) })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {DAYS.map(d => (
                      <SelectItem key={d.value} value={String(d.value)}>{d.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Début</Label>
                <Select value={form.startTime} onValueChange={(v) => setForm({ ...form, startTime: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map(t => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Fin</Label>
                <Select value={form.endTime} onValueChange={(v) => setForm({ ...form, endTime: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {TIME_SLOTS.map(t => (
                      <SelectItem key={t} value={t}>{t}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>Salle</Label>
              <Input value={form.room} onChange={(e) => setForm({ ...form, room: e.target.value })} placeholder="Ex: Salle A1" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleSubmit} className="bg-emerald-600 hover:bg-emerald-700 text-white">
              {editingSlot ? 'Modifier' : 'Ajouter'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <Dialog open={deleteDialog} onOpenChange={setDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Supprimer le créneau</DialogTitle>
          </DialogHeader>
          <p className="text-gray-600">Êtes-vous sûr de vouloir supprimer ce créneau ?</p>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialog(false)}>Annuler</Button>
            <Button variant="destructive" onClick={handleDelete}>Supprimer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
