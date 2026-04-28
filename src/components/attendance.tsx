'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  CalendarCheck,
  UserCheck,
  UserX,
  Clock,
  Save,
  Filter,
  Calendar,
  CheckCircle2,
  XCircle,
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
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';

interface Classe {
  id: string;
  name: string;
  _count: { students: number };
}

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  classe: { id: string; name: string };
}

interface AttendanceRecord {
  id: string;
  studentId: string;
  date: string;
  status: string;
  reason: string | null;
  student: { firstName: string; lastName: string; classe: { name: string } };
}

export function Attendance() {
  const [classes, setClasses] = useState<Classe[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [classId, setClassId] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [attendanceMap, setAttendanceMap] = useState<Record<string, string>>({});
  const [viewMode, setViewMode] = useState<'entry' | 'history'>('entry');
  const [historyData, setHistoryData] = useState<AttendanceRecord[]>([]);

  const fetchInitial = useCallback(async () => {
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
        records.forEach((r: AttendanceRecord) => {
          map[r.studentId] = r.status;
        });
        setAttendanceMap(map);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, [classId, selectedDate]);

  useEffect(() => { fetchInitial(); }, [fetchInitial]);

  const fetchStudents = useCallback(async () => {
    if (!classId) return;
    try {
      const res = await fetch(`/api/students?classId=${classId}`);
      if (res.ok) setStudents(await res.json());
    } catch (e) {
      console.error(e);
    }
  }, [classId]);

  useEffect(() => { if (classId) fetchStudents(); }, [classId, fetchStudents]);

  const fetchHistory = useCallback(async () => {
    if (!classId) return;
    try {
      const res = await fetch(`/api/attendance?classId=${classId}`);
      if (res.ok) setHistoryData(await res.json());
    } catch (e) {
      console.error(e);
    }
  }, [classId]);

  useEffect(() => {
    if (viewMode === 'history' && classId) fetchHistory();
  }, [viewMode, classId, fetchHistory]);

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
      if (res.ok) {
        toast.success('Appel enregistré avec succès');
      } else {
        toast.error("Erreur lors de l'enregistrement");
      }
    } catch {
      toast.error('Erreur serveur');
    } finally {
      setSaving(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'présent': return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
      case 'absent': return <XCircle className="h-4 w-4 text-red-500" />;
      case 'retard': return <AlertTriangle className="h-4 w-4 text-amber-500" />;
      default: return <CheckCircle2 className="h-4 w-4 text-emerald-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'présent': return 'bg-emerald-100 text-emerald-700';
      case 'absent': return 'bg-red-100 text-red-700';
      case 'retard': return 'bg-amber-100 text-amber-700';
      default: return 'bg-emerald-100 text-emerald-700';
    }
  };

  // Stats for selected date
  const presentCount = students.filter(s => (attendanceMap[s.id] || 'présent') === 'présent').length;
  const absentCount = students.filter(s => attendanceMap[s.id] === 'absent').length;
  const lateCount = students.filter(s => attendanceMap[s.id] === 'retard').length;

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="flex gap-3"><Skeleton className="h-10 w-44" /><Skeleton className="h-10 w-40" /></div>
        <Card><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion de Présence</h2>
          <p className="text-gray-500 text-sm mt-1">Appel journalier et historique</p>
        </div>
      </div>

      {/* Filters & Controls */}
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
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full sm:w-44"
            />
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'entry' ? 'default' : 'outline'}
                onClick={() => setViewMode('entry')}
                className={viewMode === 'entry' ? 'bg-emerald-600 text-white' : ''}
              >
                Saisie
              </Button>
              <Button
                variant={viewMode === 'history' ? 'default' : 'outline'}
                onClick={() => setViewMode('history')}
                className={viewMode === 'history' ? 'bg-emerald-600 text-white' : ''}
              >
                Historique
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {viewMode === 'entry' && classId && (
        <>
          {/* Stats */}
          <div className="grid grid-cols-3 gap-3">
            <Card className="border-emerald-200">
              <CardContent className="p-3 text-center">
                <UserCheck className="h-5 w-5 text-emerald-600 mx-auto mb-1" />
                <p className="text-2xl font-bold text-emerald-700">{presentCount}</p>
                <p className="text-xs text-gray-500">Présents</p>
              </CardContent>
            </Card>
            <Card className="border-red-200">
              <CardContent className="p-3 text-center">
                <UserX className="h-5 w-5 text-red-500 mx-auto mb-1" />
                <p className="text-2xl font-bold text-red-600">{absentCount}</p>
                <p className="text-xs text-gray-500">Absents</p>
              </CardContent>
            </Card>
            <Card className="border-amber-200">
              <CardContent className="p-3 text-center">
                <Clock className="h-5 w-5 text-amber-500 mx-auto mb-1" />
                <p className="text-2xl font-bold text-amber-600">{lateCount}</p>
                <p className="text-xs text-gray-500">Retards</p>
              </CardContent>
            </Card>
          </div>

          {/* Bulk Actions */}
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => handleBulkSet('présent')} className="text-emerald-600 border-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5 mr-1" /> Tous présents
            </Button>
            <Button variant="outline" size="sm" onClick={() => handleBulkSet('absent')} className="text-red-600 border-red-300">
              <XCircle className="h-3.5 w-3.5 mr-1" /> Tous absents
            </Button>
            <Button
              onClick={handleSave}
              disabled={saving}
              className="bg-emerald-600 hover:bg-emerald-700 text-white ml-auto"
            >
              <Save className="h-4 w-4 mr-1" />
              {saving ? 'Enregistrement...' : 'Enregistrer'}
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
                    <TableRow>
                      <TableCell colSpan={2} className="text-center py-8 text-gray-500">
                        Aucun élève dans cette classe
                      </TableCell>
                    </TableRow>
                  ) : (
                    students.map((student) => (
                      <TableRow key={student.id} className="hover:bg-gray-50/50">
                        <TableCell className="font-medium">
                          {student.lastName} {student.firstName}
                        </TableCell>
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
        </>
      )}

      {viewMode === 'history' && classId && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-base font-semibold flex items-center gap-2">
              <Calendar className="h-4 w-4 text-emerald-600" />
              Historique de Présence
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="overflow-x-auto max-h-96 overflow-y-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gray-50/50 sticky top-0">
                    <TableHead>Date</TableHead>
                    <TableHead>Élève</TableHead>
                    <TableHead className="text-center">Statut</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {historyData.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={3} className="text-center py-8 text-gray-500">
                        Aucun enregistrement
                      </TableCell>
                    </TableRow>
                  ) : (
                    historyData.slice(0, 100).map((record) => (
                      <TableRow key={record.id} className="hover:bg-gray-50/50">
                        <TableCell className="text-sm">{record.date}</TableCell>
                        <TableCell className="font-medium text-sm">
                          {record.student.lastName} {record.student.firstName}
                        </TableCell>
                        <TableCell className="text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            {getStatusIcon(record.status)}
                            <Badge className={getStatusColor(record.status)}>
                              {record.status}
                            </Badge>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>
      )}
    </motion.div>
  );
}
