'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import {
  Send,
  MessageSquare,
  Filter,
  Eye,
  Plus,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { Textarea } from '@/components/ui/textarea';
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
import { toast } from 'sonner';

interface MessagingProps {
  userId: string;
}

interface Message {
  id: string;
  fromUserId: string;
  toUserId: string;
  subject: string;
  content: string;
  type: string;
  channel: string;
  isRead: boolean;
  createdAt: string;
  fromUser: { id: string; firstName: string; lastName: string; role: string };
  toUser: { id: string; firstName: string; lastName: string; role: string };
}

interface Recipient {
  id: string;
  firstName: string;
  lastName: string;
  role: string;
  login: string;
}

export function Messaging({ userId }: MessagingProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [loading, setLoading] = useState(true);
  const [typeFilter, setTypeFilter] = useState('all');
  const [composeOpen, setComposeOpen] = useState(false);
  const [detailOpen, setDetailOpen] = useState(false);
  const [selectedMsg, setSelectedMsg] = useState<Message | null>(null);
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState({
    toUserId: '',
    subject: '',
    content: '',
    type: 'info',
    channel: 'app',
  });

  const fetchMessages = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages?userId=${userId}&role=admin`);
      if (res.ok) setMessages(await res.json());
    } catch {} finally { setLoading(false); }
  }, [userId]);

  useEffect(() => {
    fetchMessages();
    // Fetch recipients (parents and teachers)
    async function fetchRecipients() {
      try {
        const [studentsRes, teachersRes] = await Promise.all([fetch('/api/students'), fetch('/api/teachers')]);
        if (studentsRes.ok) {
          const students = await studentsRes.json();
          // We'll use parent info from students
        }
        if (teachersRes.ok) {
          // nothing special needed
        }
      } catch {}
    }
    // Just fetch all users via a simple approach
    fetch('/api/students').then(r => r.json()).catch(() => {});
  }, [fetchMessages, userId]);

  // For recipients, we'll build from messages sent/received
  useEffect(() => {
    if (messages.length === 0) return;
    const userMap = new Map<string, Recipient>();
    messages.forEach(m => {
      if (m.fromUser.id !== userId) {
        userMap.set(m.fromUser.id, { id: m.fromUser.id, firstName: m.fromUser.firstName, lastName: m.fromUser.lastName, role: m.fromUser.role, login: '' });
      }
      if (m.toUser.id !== userId) {
        userMap.set(m.toUser.id, { id: m.toUser.id, firstName: m.toUser.firstName, lastName: m.toUser.lastName, role: m.toUser.role, login: '' });
      }
    });
    setRecipients(Array.from(userMap.values()));
  }, [messages, userId]);

  const filtered = typeFilter === 'all' ? messages : messages.filter(m => m.type === typeFilter);
  const unreadCount = messages.filter(m => !m.isRead && m.toUserId === userId).length;

  const handleSend = async () => {
    if (!form.toUserId || !form.subject || !form.content) {
      toast.error('Veuillez remplir tous les champs');
      return;
    }
    setSending(true);
    try {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fromUserId: userId,
          toUserId: form.toUserId,
          subject: form.subject,
          content: form.content,
          type: form.type,
          channel: form.channel,
        }),
      });
      if (res.ok) {
        toast.success('Message envoyé');
        setComposeOpen(false);
        setForm({ toUserId: '', subject: '', content: '', type: 'info', channel: 'app' });
        fetchMessages();
      }
    } catch { toast.error('Erreur'); }
    finally { setSending(false); }
  };

  const markAsRead = async (msg: Message) => {
    if (msg.toUserId === userId && !msg.isRead) {
      try {
        await fetch('/api/messages', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: msg.id, isRead: true }),
        });
        fetchMessages();
      } catch {}
    }
  };

  const getChannelBadge = (channel: string) => {
    const colors: Record<string, string> = {
      app: 'bg-gray-100 text-gray-600',
      sms: 'bg-green-100 text-green-700',
      whatsapp: 'bg-emerald-100 text-emerald-700',
    };
    return <Badge className={`text-[10px] px-1.5 ${colors[channel] || 'bg-gray-100'}`}>{channel}</Badge>;
  };

  const getTypeBadge = (type: string) => {
    const colors: Record<string, string> = {
      info: 'bg-blue-100 text-blue-700',
      relance: 'bg-amber-100 text-amber-700',
      alerte: 'bg-red-100 text-red-700',
      note: 'bg-emerald-100 text-emerald-700',
    };
    return <Badge className={`text-[10px] px-1.5 ${colors[type] || 'bg-gray-100'}`}>{type}</Badge>;
  };

  if (loading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-48" />
        <Card><CardContent className="p-4"><Skeleton className="h-64 w-full" /></CardContent></Card>
      </div>
    );
  }

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Messagerie</h2>
          <p className="text-gray-500 text-sm mt-1">{unreadCount} non lu(s) · {messages.length} message(s)</p>
        </div>
        <Button onClick={() => setComposeOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
          <Plus className="h-4 w-4" /> Nouveau Message
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            <Select value={typeFilter} onValueChange={setTypeFilter}>
              <SelectTrigger className="w-full sm:w-44">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous les types</SelectItem>
                <SelectItem value="info">Info</SelectItem>
                <SelectItem value="relance">Relance</SelectItem>
                <SelectItem value="alerte">Alerte</SelectItem>
                <SelectItem value="note">Note</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2 ml-auto">
              <span className="text-xs text-gray-500">
                <MessageSquare className="h-3.5 w-3.5 inline mr-1" />
                Envoyés: {messages.filter(m => m.fromUserId === userId).length}
              </span>
              <span className="text-xs text-gray-500">
                Reçus: {messages.filter(m => m.toUserId === userId).length}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Messages Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50 sticky top-0">
                  <TableHead className="w-8"></TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>De</TableHead>
                  <TableHead>À</TableHead>
                  <TableHead>Sujet</TableHead>
                  <TableHead className="hidden sm:table-cell">Canal</TableHead>
                  <TableHead className="hidden md:table-cell">Type</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filtered.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">Aucun message</TableCell>
                  </TableRow>
                ) : (
                  filtered.map(msg => (
                    <TableRow
                      key={msg.id}
                      className={`hover:bg-gray-50/50 cursor-pointer ${!msg.isRead && msg.toUserId === userId ? 'bg-emerald-50/50' : ''}`}
                      onClick={() => { setSelectedMsg(msg); setDetailOpen(true); markAsRead(msg); }}
                    >
                      <TableCell>
                        {!msg.isRead && msg.toUserId === userId && <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />}
                      </TableCell>
                      <TableCell className="text-xs">{new Date(msg.createdAt).toLocaleDateString('fr-FR')}</TableCell>
                      <TableCell className="text-sm">
                        <span className={msg.fromUserId === userId ? 'font-medium' : ''}>
                          {msg.fromUser.firstName} {msg.fromUser.lastName}
                        </span>
                        {msg.fromUserId === userId && <span className="text-xs text-gray-400 ml-1">(vous)</span>}
                      </TableCell>
                      <TableCell className="text-sm">
                        {msg.toUser.firstName} {msg.toUser.lastName}
                        {msg.toUserId === userId && <span className="text-xs text-gray-400 ml-1">(vous)</span>}
                      </TableCell>
                      <TableCell className="font-medium text-sm">{msg.subject}</TableCell>
                      <TableCell className="hidden sm:table-cell">{getChannelBadge(msg.channel)}</TableCell>
                      <TableCell className="hidden md:table-cell">{getTypeBadge(msg.type)}</TableCell>
                      <TableCell className="text-right">
                        <Button variant="ghost" size="icon" onClick={(e) => { e.stopPropagation(); setSelectedMsg(msg); setDetailOpen(true); markAsRead(msg); }}>
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Compose Dialog */}
      <Dialog open={composeOpen} onOpenChange={setComposeOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Send className="h-5 w-5 text-emerald-600" />
              Nouveau Message
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="space-y-2">
              <Label>Destinataire *</Label>
              <Select value={form.toUserId} onValueChange={(v) => setForm({ ...form, toUserId: v })}>
                <SelectTrigger><SelectValue placeholder="Choisir un destinataire" /></SelectTrigger>
                <SelectContent>
                  {recipients.map(r => (
                    <SelectItem key={r.id} value={r.id}>
                      {r.firstName} {r.lastName} ({r.role})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Sujet *</Label>
              <Input value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} placeholder="Sujet du message" />
            </div>
            <div className="space-y-2">
              <Label>Contenu *</Label>
              <Textarea
                value={form.content}
                onChange={(e) => setForm({ ...form, content: e.target.value })}
                placeholder="Votre message..."
                rows={5}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-2">
                <Label>Type</Label>
                <Select value={form.type} onValueChange={(v) => setForm({ ...form, type: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="info">Information</SelectItem>
                    <SelectItem value="relance">Relance</SelectItem>
                    <SelectItem value="alerte">Alerte</SelectItem>
                    <SelectItem value="note">Note</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Canal</Label>
                <Select value={form.channel} onValueChange={(v) => setForm({ ...form, channel: v })}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="app">App</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setComposeOpen(false)}>Annuler</Button>
            <Button onClick={handleSend} disabled={sending} className="bg-emerald-600 hover:bg-emerald-700 text-white gap-2">
              <Send className="h-4 w-4" />
              {sending ? 'Envoi...' : 'Envoyer'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Message Detail Dialog */}
      <Dialog open={detailOpen} onOpenChange={setDetailOpen}>
        <DialogContent>
          {selectedMsg && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>{selectedMsg.subject}</DialogTitle>
              </DialogHeader>
              <div className="flex items-center gap-2 flex-wrap">
                {getTypeBadge(selectedMsg.type)}
                {getChannelBadge(selectedMsg.channel)}
                <span className="text-xs text-gray-400">{new Date(selectedMsg.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span className="text-gray-500">De: </span>
                  <strong>{selectedMsg.fromUser.firstName} {selectedMsg.fromUser.lastName}</strong>
                  <Badge variant="secondary" className="ml-1 text-[10px]">{selectedMsg.fromUser.role}</Badge>
                </div>
                <div>
                  <span className="text-gray-500">À: </span>
                  <strong>{selectedMsg.toUser.firstName} {selectedMsg.toUser.lastName}</strong>
                  <Badge variant="secondary" className="ml-1 text-[10px]">{selectedMsg.toUser.role}</Badge>
                </div>
              </div>
              <div className="p-4 bg-gray-50 rounded-lg">
                <p className="text-sm text-gray-700 leading-relaxed whitespace-pre-wrap">{selectedMsg.content}</p>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}
