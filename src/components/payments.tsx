'use client';

import { useEffect, useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  Plus,
  Filter,
  Search,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  Clock,
  FileText,
  Eye,
  X,
  Receipt,
  TrendingUp,
  TrendingDown,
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
import { toast } from 'sonner';

interface Student {
  id: string;
  firstName: string;
  lastName: string;
  classe: { name: string };
}

interface Payment {
  id: string;
  studentId: string;
  amount: number;
  paymentType: string;
  method: string;
  reference: string | null;
  status: string;
  date: string;
  receiptNumber: string | null;
  student: { firstName: string; lastName: string; classe: { name: string } };
}

export function Payments() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [receiptOpen, setReceiptOpen] = useState(false);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);
  const [form, setForm] = useState({
    studentId: '',
    amount: '',
    paymentType: 'Scolarité',
    method: 'Espèces',
    reference: '',
    date: new Date().toISOString().split('T')[0],
  });

  const fetchData = useCallback(async () => {
    try {
      const [paymentsRes, studentsRes] = await Promise.all([
        fetch('/api/payments'),
        fetch('/api/students'),
      ]);
      if (paymentsRes.ok) setPayments(await paymentsRes.json());
      if (studentsRes.ok) setStudents(await studentsRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchData(); }, [fetchData]);

  const filteredPayments = payments.filter(p => {
    if (statusFilter !== 'all' && p.status !== statusFilter) return false;
    if (typeFilter !== 'all' && p.paymentType !== typeFilter) return false;
    if (search) {
      const s = search.toLowerCase();
      const fullName = `${p.student.lastName} ${p.student.firstName}`.toLowerCase();
      if (!fullName.includes(s) && !p.receiptNumber?.toLowerCase().includes(s)) return false;
    }
    return true;
  });

  const totalCollected = filteredPayments.filter(p => p.status === 'payé').reduce((s, p) => s + p.amount, 0);
  const totalPending = filteredPayments.filter(p => p.status === 'en_attente').reduce((s, p) => s + p.amount, 0);

  const handleAdd = async () => {
    if (!form.studentId || !form.amount) {
      toast.error('Veuillez remplir tous les champs obligatoires');
      return;
    }
    try {
      const receiptNumber = `REC-${Date.now().toString(36).toUpperCase()}`;
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          amount: parseFloat(form.amount),
          status: 'payé',
          receiptNumber,
        }),
      });
      if (res.ok) {
        toast.success('Paiement enregistré');
        setAddDialogOpen(false);
        setForm({ studentId: '', amount: '', paymentType: 'Scolarité', method: 'Espèces', reference: '', date: new Date().toISOString().split('T')[0] });
        fetchData();
      }
    } catch {
      toast.error('Erreur lors de l\'enregistrement');
    }
  };

  const handleUpdateStatus = async (payment: Payment, newStatus: string) => {
    try {
      const res = await fetch('/api/payments', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: payment.id, status: newStatus }),
      });
      if (res.ok) {
        toast.success('Statut mis à jour');
        fetchData();
      }
    } catch {
      toast.error('Erreur lors de la mise à jour');
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'payé': return <Badge className="bg-emerald-100 text-emerald-700"><CheckCircle2 className="h-3 w-3 mr-1" />Payé</Badge>;
      case 'en_attente': return <Badge className="bg-amber-100 text-amber-700"><Clock className="h-3 w-3 mr-1" />En attente</Badge>;
      case 'annulé': return <Badge className="bg-red-100 text-red-700"><X className="h-3 w-3 mr-1" />Annulé</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24" />)}
        </div>
        <Card><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Gestion des Paiements</h2>
          <p className="text-gray-500 text-sm mt-1">{filteredPayments.length} paiements trouvés</p>
        </div>
        <Button onClick={() => setAddDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
          <Plus className="h-4 w-4" />
          Nouveau Paiement
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-emerald-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-emerald-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Collecté</p>
                <p className="text-xl font-bold text-emerald-700">{totalCollected.toLocaleString('fr-FR')} €</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-100 rounded-lg">
                <TrendingDown className="h-5 w-5 text-amber-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">En Attente</p>
                <p className="text-xl font-bold text-amber-700">{totalPending.toLocaleString('fr-FR')} €</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <CreditCard className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-500">Total Paiements</p>
                <p className="text-xl font-bold text-blue-700">{(totalCollected + totalPending).toLocaleString('fr-FR')} €</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                placeholder="Rechercher par nom ou reçu..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les statuts</SelectItem>
                <SelectItem value="payé">Payé</SelectItem>
                <SelectItem value="en_attente">En attente</SelectItem>
                <SelectItem value="annulé">Annulé</SelectItem>
              </SelectContent>
            </Select>
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-40">
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="Inscription">Inscription</SelectItem>
                <SelectItem value="Scolarité">Scolarité</SelectItem>
                <SelectItem value="Cantine">Cantine</SelectItem>
                <SelectItem value="Transport">Transport</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payment Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead>Date</TableHead>
                  <TableHead>Élève</TableHead>
                  <TableHead className="hidden sm:table-cell">Type</TableHead>
                  <TableHead className="hidden md:table-cell">Mode</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      Aucun paiement trouvé
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPayments.map((payment) => (
                    <TableRow key={payment.id} className="hover:bg-gray-50/50">
                      <TableCell className="text-sm">{payment.date}</TableCell>
                      <TableCell>
                        <p className="font-medium text-sm">{payment.student.lastName} {payment.student.firstName}</p>
                        <p className="text-xs text-gray-500 sm:hidden">{payment.paymentType}</p>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell">
                        <Badge variant="secondary">{payment.paymentType}</Badge>
                      </TableCell>
                      <TableCell className="hidden md:table-cell text-sm">{payment.method}</TableCell>
                      <TableCell className="font-semibold">{payment.amount.toLocaleString('fr-FR')} €</TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          <Button variant="ghost" size="icon" onClick={() => { setSelectedPayment(payment); setReceiptOpen(true); }} title="Voir reçu">
                            <Eye className="h-4 w-4" />
                          </Button>
                          {payment.status === 'en_attente' && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleUpdateStatus(payment, 'payé')}
                              title="Marquer comme payé"
                              className="text-emerald-600"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                            </Button>
                          )}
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

      {/* Add Payment Dialog */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nouveau Paiement</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Élève *</Label>
              <Select value={form.studentId} onValueChange={(v) => setForm({ ...form, studentId: v })}>
                <SelectTrigger><SelectValue placeholder="Choisir un élève" /></SelectTrigger>
                <SelectContent>
                  {students.map(s => (
                    <SelectItem key={s.id} value={s.id}>{s.lastName} {s.firstName} ({s.classe.name})</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Montant (€) *</Label>
                <Input type="number" min="0" step="0.01" value={form.amount} onChange={(e) => setForm({ ...form, amount: e.target.value })} placeholder="0.00" />
              </div>
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.paymentType} onValueChange={(v) => setForm({ ...form, paymentType: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Inscription">Inscription</SelectItem>
                    <SelectItem value="Scolarité">Scolarité</SelectItem>
                    <SelectItem value="Cantine">Cantine</SelectItem>
                    <SelectItem value="Transport">Transport</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Mode de paiement</Label>
                <Select value={form.method} onValueChange={(v) => setForm({ ...form, method: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Espèces">Espèces</SelectItem>
                    <SelectItem value="Chèque">Chèque</SelectItem>
                    <SelectItem value="Virement">Virement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Date</Label>
                <Input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Référence</Label>
              <Input value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} placeholder="Numéro de facture ou chèque" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Annuler</Button>
            <Button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700 text-white">Enregistrer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Receipt Preview */}
      <Dialog open={receiptOpen} onOpenChange={setReceiptOpen}>
        <DialogContent className="max-w-md">
          {selectedPayment && (
            <div className="space-y-4">
              <div className="text-center border-b pb-4">
                <Receipt className="h-8 w-8 text-emerald-600 mx-auto mb-2" />
                <h3 className="text-lg font-bold text-gray-900">REÇU DE PAIEMENT</h3>
                <p className="text-sm text-gray-500">ÉCOLE MANAGER</p>
              </div>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-500">N° Reçu:</span>
                  <span className="font-mono font-medium">{selectedPayment.receiptNumber || 'N/A'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Date:</span>
                  <span className="font-medium">{selectedPayment.date}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-500">Élève:</span>
                  <span className="font-medium">{selectedPayment.student.lastName} {selectedPayment.student.firstName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Classe:</span>
                  <span className="font-medium">{selectedPayment.student.classe.name}</span>
                </div>
                <Separator />
                <div className="flex justify-between">
                  <span className="text-gray-500">Type:</span>
                  <span className="font-medium">{selectedPayment.paymentType}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Mode:</span>
                  <span className="font-medium">{selectedPayment.method}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Référence:</span>
                  <span className="font-medium">{selectedPayment.reference || 'N/A'}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center p-3 bg-emerald-50 rounded-lg">
                  <span className="text-gray-700 font-semibold">Montant:</span>
                  <span className="text-2xl font-bold text-emerald-700">{selectedPayment.amount.toLocaleString('fr-FR')} €</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-500">Statut:</span>
                  {getStatusBadge(selectedPayment.status)}
                </div>
              </div>
              <div className="border-t pt-4 mt-4 text-center">
                <p className="text-xs text-gray-400">Merci pour votre paiement</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
