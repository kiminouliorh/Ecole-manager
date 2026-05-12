'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  BookOpen,
  MessageSquare,
  CreditCard,
  LogIn,
  LogOut,
  Menu,
  X,
  School,
  Eye,
  ChevronRight,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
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
} from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

interface Child {
  id: string;
  firstName: string;
  lastName: string;
  classe: { id: string; name: string; level: string };
  _count: { grades: number; payments: number; attendance: number };
}

interface User {
  id: string;
  login: string;
  firstName: string;
  lastName: string;
  role: string;
  phone: string | null;
  email: string | null;
  parentId: string | null;
  children?: Child[];
}

interface ParentAppProps {
  user: User;
  onLogout: () => void;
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
  subject: { name: string; code: string | null; coefficient: number };
}

interface Payment {
  id: string;
  studentId: string;
  amount: number;
  paymentType: string;
  method: string;
  status: string;
  date: string;
  receiptNumber: string | null;
  student: { firstName: string; lastName: string; classe: { name: string } };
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

interface CheckInOut {
  id: string;
  studentId: string;
  type: string;
  date: string;
  time: string;
  comment: string | null;
  createdAt: string;
  student: { id: string; firstName: string; lastName: string; classe: { id: string; name: string; level: string } };
  notedBy: { firstName: string; lastName: string; role: string };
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

type TabId = 'dashboard' | 'grades' | 'messages' | 'payments' | 'checkinout';

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: 'grades', label: 'Notes', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'messages', label: 'Messages', icon: <MessageSquare className="h-5 w-5" /> },
  { id: 'payments', label: 'Paiements', icon: <CreditCard className="h-5 w-5" /> },
  { id: 'checkinout', label: 'Arrivée / Départ', icon: <LogIn className="h-5 w-5" /> },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const item = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export function ParentApp({ user, onLogout }: ParentAppProps) {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);

  // Fetch unread messages count
  const fetchUnreadCount = useCallback(async () => {
    try {
      const res = await fetch(`/api/messages?userId=${user.id}&role=parent`);
      if (res.ok) {
        const data: Message[] = await res.json();
        setMessages(data);
        setUnreadCount(data.filter(m => !m.isRead).length);
      }
    } catch {
      // silent
    }
  }, [user.id]);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const res = await fetch(`/api/messages?userId=${user.id}&role=parent`);
      if (!cancelled && res.ok) {
        const data: Message[] = await res.json();
        setMessages(data);
        setUnreadCount(data.filter(m => !m.isRead).length);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [user.id]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard': return <ParentDashboard user={user} messages={messages} onTabChange={(t) => { setActiveTab(t as TabId); setMobileOpen(false); }} />;
      case 'grades': return <ParentGrades user={user} />;
      case 'messages': return <ParentMessages user={user} messages={messages} onRefresh={fetchUnreadCount} />;
      case 'payments': return <ParentPayments user={user} />;
      case 'checkinout': return <ParentCheckInOut user={user} />;
      default: return <ParentDashboard user={user} messages={messages} onTabChange={(t) => { setActiveTab(t as TabId); setMobileOpen(false); }} />;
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
          {/* Logo */}
          <div className="flex items-center justify-between p-5 border-b border-gray-100">
            <div className="flex items-center gap-3">
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-sky-500 text-white">
                <School className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">PORTAIL</h1>
                <p className="text-xs font-semibold text-sky-500 tracking-wider">PARENT</p>
              </div>
            </div>
            <button onClick={() => setMobileOpen(false)} className="p-1 rounded-md hover:bg-gray-100 md:hidden">
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((nav) => (
              <button
                key={nav.id}
                onClick={() => {
                  setActiveTab(nav.id);
                  setMobileOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  activeTab === nav.id
                    ? 'bg-sky-50 text-sky-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <span className={cn(activeTab === nav.id ? 'text-sky-500' : 'text-gray-400')}>
                  {nav.icon}
                </span>
                {nav.label}
                {nav.id === 'messages' && unreadCount > 0 && (
                  <Badge className="ml-auto bg-red-500 text-white text-[10px] px-1.5">{unreadCount}</Badge>
                )}
              </button>
            ))}
          </nav>

          {/* User Info + Logout */}
          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-sky-100 flex items-center justify-center">
                <span className="text-sm font-bold text-sky-700">
                  {user.firstName[0]}{user.lastName[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user.firstName} {user.lastName}</p>
                <Badge className="bg-sky-100 text-sky-700 text-[10px]">Parent</Badge>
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
            <p className="text-xs text-gray-400">ÉCOLE MANAGER © {new Date().getFullYear()} — Portail Parent</p>
          </div>
        </footer>
      </main>
    </div>
  );
}

/* ======================== PARENT DASHBOARD ======================== */
function ParentDashboard({ user, messages, onTabChange }: { user: User; messages: Message[]; onTabChange: (tab: string) => void }) {
  const children = user.children || [];
  const recentMessages = messages.slice(0, 3);
  const unpaidPayments = children.reduce((acc, c) => acc + c._count.payments, 0);

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <motion.div variants={item}>
        <h2 className="text-2xl font-bold text-gray-900">Bienvenue, {user.firstName} {user.lastName}</h2>
        <p className="text-gray-500 mt-1">Voici un résumé de vos enfants</p>
      </motion.div>

      {/* Children Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {children.map((child) => (
          <motion.div key={child.id} variants={item}>
            <Card className="hover:shadow-md transition-shadow">
              <CardContent className="p-5">
                <div className="flex items-start justify-between">
                  <div>
                    <p className="text-lg font-semibold text-gray-900">{child.firstName} {child.lastName}</p>
                    <Badge variant="secondary">{child.classe.name}</Badge>
                    <p className="text-xs text-gray-400 mt-1">{child.classe.level}</p>
                  </div>
                  <div className="text-right text-sm text-gray-500 space-y-1">
                    <p>{child._count.grades} notes</p>
                    <p>{child._count.payments} paiements</p>
                    <p>{child._count.attendance} présences</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Quick Links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Notes', tab: 'grades', icon: <BookOpen className="h-5 w-5" />, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Messages', tab: 'messages', icon: <MessageSquare className="h-5 w-5" />, color: 'bg-sky-50 text-sky-600' },
          { label: 'Paiements', tab: 'payments', icon: <CreditCard className="h-5 w-5" />, color: 'bg-amber-50 text-amber-600' },
          { label: 'Arrivée / Départ', tab: 'checkinout', icon: <LogIn className="h-5 w-5" />, color: 'bg-violet-50 text-violet-600' },
        ].map(link => (
          <motion.button
            key={link.tab}
            variants={item}
            whileHover={{ scale: 1.02 }}
            onClick={() => onTabChange(link.tab)}
            className="p-4 rounded-xl border border-gray-200 hover:border-gray-300 text-center transition-colors cursor-pointer"
          >
            <div className={`mx-auto w-10 h-10 rounded-lg flex items-center justify-center ${link.color}`}>
              {link.icon}
            </div>
            <p className="text-sm font-medium mt-2">{link.label}</p>
          </motion.button>
        ))}
      </div>

      {/* Recent Messages */}
      <motion.div variants={item}>
        <Card>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base font-semibold flex items-center gap-2">
                <MessageSquare className="h-4 w-4 text-sky-500" />
                Messages récents
              </CardTitle>
              <Button variant="ghost" size="sm" onClick={() => onTabChange('messages')}>
                Voir tout <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentMessages.length === 0 ? (
              <p className="text-sm text-gray-400 text-center py-4">Aucun message</p>
            ) : (
              <div className="space-y-2">
                {recentMessages.map(msg => (
                  <div key={msg.id} className={`p-3 rounded-lg ${!msg.isRead ? 'bg-sky-50 border border-sky-200' : 'bg-gray-50'}`}>
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium">{msg.subject}</p>
                      <div className="flex items-center gap-1">
                        {!msg.isRead && <span className="w-2 h-2 rounded-full bg-sky-500" />}
                        <ChannelBadge channel={msg.channel} />
                      </div>
                    </div>
                    <p className="text-xs text-gray-500 mt-1 line-clamp-1">{msg.content}</p>
                    <p className="text-xs text-gray-400 mt-1">
                      {msg.fromUser.firstName} {msg.fromUser.lastName} — {new Date(msg.createdAt).toLocaleDateString('fr-FR')}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
}

/* ======================== PARENT GRADES ======================== */
function ParentGrades({ user }: { user: User }) {
  const children = user.children || [];
  const [selectedChild, setSelectedChild] = useState(children[0]?.id || '');
  const [trimester, setTrimester] = useState('1');
  const [grades, setGrades] = useState<Grade[]>([]);
  const [subjects, setSubjects] = useState<{ id: string; name: string; coefficient: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [bulletinOpen, setBulletinOpen] = useState(false);
  const [bulletin, setBulletin] = useState<Bulletin | null>(null);
  const [bulletinLoading, setBulletinLoading] = useState(false);

  const child = children.find(c => c.id === selectedChild);

  useEffect(() => {
    async function fetch() {
      try {
        const subjectsRes = await fetch('/api/subjects');
        if (subjectsRes.ok) setSubjects(await subjectsRes.json());
      } catch {}
      setLoading(false);
    }
    fetch();
  }, []);

  useEffect(() => {
    if (!selectedChild) return;
    async function fetchGrades() {
      try {
        const res = await fetch(`/api/grades?studentId=${selectedChild}&trimester=${trimester}`);
        if (res.ok) setGrades(await res.json());
      } catch {}
    }
    fetchGrades();
  }, [selectedChild, trimester]);

  const getAvg = (subjectId: string) => {
    const sg = grades.filter(g => g.subjectId === subjectId);
    return sg.length > 0 ? sg.reduce((s, g) => s + g.score, 0) / sg.length : null;
  };

  const getWeightedAvg = () => {
    let total = 0, totalCoeff = 0;
    subjects.forEach(sub => {
      const avg = getAvg(sub.id);
      if (avg !== null) { total += avg * sub.coefficient; totalCoeff += sub.coefficient; }
    });
    return totalCoeff > 0 ? total / totalCoeff : null;
  };

  const generateBulletin = async () => {
    if (!selectedChild) return;
    setBulletinLoading(true);
    setBulletinOpen(true);
    try {
      const res = await fetch(`/api/bulletin?studentId=${selectedChild}&trimester=${trimester}`);
      if (res.ok) setBulletin(await res.json());
    } catch {} finally { setBulletinLoading(false); }
  };

  const weightedAvg = getWeightedAvg();

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Notes de {child?.firstName || 'votre enfant'}</h2>
        <p className="text-gray-500 text-sm mt-1">Consultez les notes par trimestre</p>
      </div>

      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-3">
            {children.length > 1 && (
              <Select value={selectedChild} onValueChange={setSelectedChild}>
                <SelectTrigger className="w-full sm:w-48"><SelectValue placeholder="Enfant" /></SelectTrigger>
                <SelectContent>
                  {children.map(c => <SelectItem key={c.id} value={c.id}>{c.firstName} {c.lastName}</SelectItem>)}
                </SelectContent>
              </Select>
            )}
            <Select value={trimester} onValueChange={setTrimester}>
              <SelectTrigger className="w-full sm:w-40"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="1">Trimestre 1</SelectItem>
                <SelectItem value="2">Trimestre 2</SelectItem>
                <SelectItem value="3">Trimestre 3</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" className="bg-emerald-600 text-white hover:bg-emerald-700" onClick={generateBulletin}>
              <Eye className="h-4 w-4 mr-2" /> Bulletin
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Average card */}
      <Card className="border-emerald-200">
        <CardContent className="p-4 flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-500">Moyenne Générale — T{trimester}</p>
            <p className="text-2xl font-bold text-emerald-700 mt-1">
              {weightedAvg ? weightedAvg.toFixed(2) + ' / 20' : '-'}
            </p>
          </div>
          <div className="text-4xl">
            {weightedAvg && weightedAvg >= 14 ? '🌟' : weightedAvg && weightedAvg >= 10 ? '👍' : weightedAvg ? '📚' : ''}
          </div>
        </CardContent>
      </Card>

      {/* Subject averages */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {subjects.map(sub => {
          const avg = getAvg(sub.id);
          return (
            <Card key={sub.id}>
              <CardContent className="p-3">
                <p className="text-xs text-gray-500 truncate">{sub.name}</p>
                <p className={`text-xl font-bold mt-1 ${avg && avg >= 10 ? 'text-emerald-700' : 'text-red-600'}`}>
                  {avg ? avg.toFixed(1) : '-'}
                </p>
                <p className="text-xs text-gray-400">Coeff. {sub.coefficient}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Grade details */}
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Détail des notes</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto max-h-96 overflow-y-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50 sticky top-0">
                  <TableHead>Date</TableHead>
                  <TableHead>Matière</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead className="text-center">Note</TableHead>
                  <TableHead className="hidden sm:table-cell">Commentaire</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {grades.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-gray-500">Aucune note</TableCell></TableRow>
                ) : (
                  grades.sort((a, b) => b.date.localeCompare(a.date)).map(g => (
                    <TableRow key={g.id} className="hover:bg-gray-50/50">
                      <TableCell className="text-sm">{g.date}</TableCell>
                      <TableCell className="font-medium text-sm">{g.subject.name}</TableCell>
                      <TableCell><Badge variant="secondary">{g.examType}</Badge></TableCell>
                      <TableCell className="text-center">
                        <span className={`inline-block px-2 py-0.5 rounded text-sm font-bold ${g.score >= 14 ? 'bg-emerald-100 text-emerald-700' : g.score >= 10 ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'}`}>
                          {g.score}/{g.maxScore}
                        </span>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-xs text-gray-500">{g.comment || '-'}</TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Bulletin Dialog */}
      <Dialog open={bulletinOpen} onOpenChange={setBulletinOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {bulletinLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-600"></div>
            </div>
          ) : bulletin ? (
            <div className="space-y-4">
              <div className="text-center border-b pb-4">
                <h2 className="text-lg font-bold text-emerald-700">ÉCOLE MANAGER</h2>
                <p className="text-sm text-gray-500">Bulletin — {bulletin.schoolYear}</p>
                <p className="text-sm font-semibold mt-1">Trimestre {bulletin.trimester}</p>
              </div>
              <div className="grid grid-cols-2 gap-4 p-3 bg-gray-50 rounded-lg text-sm">
                <div><span className="text-gray-500">Élève :</span> <strong>{bulletin.student.firstName} {bulletin.student.lastName}</strong></div>
                <div><span className="text-gray-500">Classe :</span> <strong>{bulletin.student.class}</strong></div>
                <div><span className="text-gray-500">Rang :</span> <strong>{bulletin.rank}/{bulletin.totalInClass}</strong></div>
                <div><span className="text-gray-500">Moyenne :</span> <strong className="text-emerald-700">{bulletin.generalAverage?.toFixed(2)}</strong></div>
              </div>
              <div className="border rounded-lg overflow-hidden">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-emerald-600 text-white">
                      <th className="text-left p-2">Matière</th>
                      <th className="text-center p-2">Coeff.</th>
                      <th className="text-center p-2">Moyenne</th>
                    </tr>
                  </thead>
                  <tbody>
                    {bulletin.subjectAverages.map((sa, i) => (
                      <tr key={i} className={i % 2 === 0 ? 'bg-white' : 'bg-gray-50'}>
                        <td className="p-2 font-medium">{sa.subject}</td>
                        <td className="text-center p-2">{sa.coefficient}</td>
                        <td className="text-center p-2 font-bold">
                          {sa.average !== null ? (
                            <span className={sa.average >= 10 ? 'text-emerald-600' : 'text-red-600'}>{sa.average.toFixed(2)}</span>
                          ) : '-'}
                        </td>
                      </tr>
                    ))}
                    <tr className="bg-emerald-50 font-bold">
                      <td className="p-2">Moyenne Générale</td>
                      <td></td>
                      <td className="text-center p-2 text-emerald-700 text-lg">{bulletin.generalAverage?.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
              <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
                <p className="text-xs text-gray-500">Appréciation</p>
                <p className="font-semibold text-amber-700">{bulletin.appreciation}</p>
              </div>
            </div>
          ) : null}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

/* ======================== PARENT MESSAGES ======================== */
function ParentMessages({ user, messages, onRefresh }: { user: User; messages: Message[]; onRefresh: () => void }) {
  const [selectedMsg, setSelectedMsg] = useState<Message | null>(null);
  const [typeFilter, setTypeFilter] = useState('all');

  const filtered = typeFilter === 'all' ? messages : messages.filter(m => m.type === typeFilter);

  const markAsRead = async (msg: Message) => {
    if (msg.isRead) return;
    try {
      await fetch('/api/messages', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: msg.id, isRead: true }),
      });
      onRefresh();
      setSelectedMsg({ ...msg, isRead: true });
    } catch {}
  };

  const openMessage = (msg: Message) => {
    setSelectedMsg(msg);
    markAsRead(msg);
  };

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Messages</h2>
          <p className="text-gray-500 text-sm mt-1">{messages.filter(m => !m.isRead).length} non lu(s)</p>
        </div>
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-40"><SelectValue placeholder="Type" /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">Tous</SelectItem>
            <SelectItem value="info">Info</SelectItem>
            <SelectItem value="relance">Relance</SelectItem>
            <SelectItem value="alerte">Alerte</SelectItem>
            <SelectItem value="note">Note</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="space-y-2">
        {filtered.length === 0 ? (
          <Card><CardContent className="p-8 text-center text-gray-400">Aucun message</CardContent></Card>
        ) : (
          filtered.map(msg => (
            <motion.div
              key={msg.id}
              whileHover={{ scale: 1.01 }}
              onClick={() => openMessage(msg)}
              className={`p-4 rounded-xl border cursor-pointer transition-all ${
                !msg.isRead ? 'bg-sky-50 border-sky-200 shadow-sm' : 'bg-white border-gray-200 hover:border-gray-300'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-semibold text-sm text-gray-900">{msg.subject}</p>
                    <TypeBadge type={msg.type} />
                    <ChannelBadge channel={msg.channel} />
                  </div>
                  <p className="text-sm text-gray-500 mt-1 line-clamp-2">{msg.content}</p>
                  <p className="text-xs text-gray-400 mt-2">
                    {msg.fromUser.firstName} {msg.fromUser.lastName} — {new Date(msg.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </p>
                </div>
                {!msg.isRead && <span className="w-2.5 h-2.5 rounded-full bg-sky-500 mt-1 shrink-0" />}
              </div>
            </motion.div>
          ))
        )}
      </div>

      {/* Message Detail Dialog */}
      <Dialog open={!!selectedMsg} onOpenChange={() => setSelectedMsg(null)}>
        <DialogContent>
          {selectedMsg && (
            <div className="space-y-4">
              <DialogHeader>
                <DialogTitle>{selectedMsg.subject}</DialogTitle>
              </DialogHeader>
              <div className="flex items-center gap-2 flex-wrap">
                <TypeBadge type={selectedMsg.type} />
                <ChannelBadge channel={selectedMsg.channel} />
                <span className="text-xs text-gray-400">{new Date(selectedMsg.createdAt).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
              </div>
              <Separator />
              <p className="text-sm text-gray-700 leading-relaxed">{selectedMsg.content}</p>
              <Separator />
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>De : <strong>{selectedMsg.fromUser.firstName} {selectedMsg.fromUser.lastName}</strong></span>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </motion.div>
  );
}

/* ======================== PARENT PAYMENTS ======================== */
function ParentPayments({ user }: { user: User }) {
  const children = user.children || [];
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const ids = children.map(c => c.id).join(',');
        const res = await fetch(`/api/payments?studentIds=${ids}`);
        if (res.ok && !cancelled) {
          const all: Payment[] = await res.json();
          setPayments(all.filter(p => children.some(c => c.id === p.studentId)));
        }
      } catch {}
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [children]);

  const totalPaid = payments.filter(p => p.status === 'payé').reduce((s, p) => s + p.amount, 0);
  const totalPending = payments.filter(p => p.status === 'en_attente').reduce((s, p) => s + p.amount, 0);

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-24" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Paiements</h2>
        <p className="text-gray-500 text-sm mt-1">Suivi des paiements de vos enfants</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-emerald-200">
          <CardContent className="p-4">
            <p className="text-sm text-gray-500">Total Payé</p>
            <p className="text-2xl font-bold text-emerald-700">{totalPaid.toLocaleString('fr-FR')} €</p>
          </CardContent>
        </Card>
        <Card className="border-amber-200">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-amber-500" />
              <p className="text-sm text-gray-500">En Attente</p>
            </div>
            <p className="text-2xl font-bold text-amber-700">{totalPending.toLocaleString('fr-FR')} €</p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold">Historique des paiements</CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead>Date</TableHead>
                  <TableHead>Élève</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {payments.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-gray-500">Aucun paiement</TableCell></TableRow>
                ) : (
                  payments.sort((a, b) => b.date.localeCompare(a.date)).map(p => (
                    <TableRow key={p.id} className="hover:bg-gray-50/50">
                      <TableCell className="text-sm">{p.date}</TableCell>
                      <TableCell className="font-medium text-sm">{p.student.firstName} {p.student.lastName}</TableCell>
                      <TableCell><Badge variant="secondary">{p.paymentType}</Badge></TableCell>
                      <TableCell className="font-semibold">{p.amount.toLocaleString('fr-FR')} €</TableCell>
                      <TableCell>
                        <Badge className={p.status === 'payé' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'}>
                          {p.status === 'payé' ? 'Payé' : 'En attente'}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ======================== PARENT CHECK IN/OUT ======================== */
function ParentCheckInOut({ user }: { user: User }) {
  const children = user.children || [];
  const [records, setRecords] = useState<CheckInOut[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      try {
        const child = children[0];
        if (child) {
          const res = await fetch(`/api/checkinout?studentId=${child.id}`);
          if (res.ok && !cancelled) setRecords(await res.json());
        }
      } catch {}
      if (!cancelled) setLoading(false);
    }
    load();
    return () => { cancelled = true; };
  }, [children]);

  if (loading) return <div className="space-y-4"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full" /></div>;

  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-4">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Arrivée / Départ</h2>
        <p className="text-gray-500 text-sm mt-1">Suivi des entrées et sorties de vos enfants</p>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-base font-semibold flex items-center gap-2">
            <Clock className="h-4 w-4 text-emerald-600" />
            Historique
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/50">
                  <TableHead>Date</TableHead>
                  <TableHead>Heure</TableHead>
                  <TableHead>Enfant</TableHead>
                  <TableHead className="text-center">Type</TableHead>
                  <TableHead className="hidden sm:table-cell">Noté par</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {records.length === 0 ? (
                  <TableRow><TableCell colSpan={5} className="text-center py-8 text-gray-500">Aucun enregistrement</TableCell></TableRow>
                ) : (
                  records.map(r => (
                    <TableRow key={r.id} className="hover:bg-gray-50/50">
                      <TableCell className="text-sm">{r.date}</TableCell>
                      <TableCell className="font-mono text-sm">{r.time}</TableCell>
                      <TableCell className="font-medium text-sm">{r.student.firstName} {r.student.lastName}</TableCell>
                      <TableCell className="text-center">
                        <Badge className={r.type === 'arrivee' ? 'bg-emerald-100 text-emerald-700' : 'bg-orange-100 text-orange-700'}>
                          {r.type === 'arrivee' ? '⬆️ Arrivée' : '⬇️ Départ'}
                        </Badge>
                      </TableCell>
                      <TableCell className="hidden sm:table-cell text-sm text-gray-500">
                        {r.notedBy.firstName} {r.notedBy.lastName}
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

/* ======================== HELPERS ======================== */
function ChannelBadge({ channel }: { channel: string }) {
  const colors: Record<string, string> = {
    app: 'bg-gray-100 text-gray-600',
    sms: 'bg-green-100 text-green-700',
    whatsapp: 'bg-emerald-100 text-emerald-700',
  };
  return <Badge className={`text-[10px] px-1.5 ${colors[channel] || 'bg-gray-100 text-gray-600'}`}>{channel}</Badge>;
}

function TypeBadge({ type }: { type: string }) {
  const colors: Record<string, string> = {
    info: 'bg-blue-100 text-blue-700',
    relance: 'bg-amber-100 text-amber-700',
    alerte: 'bg-red-100 text-red-700',
    note: 'bg-emerald-100 text-emerald-700',
  };
  return <Badge className={`text-[10px] px-1.5 ${colors[type] || 'bg-gray-100 text-gray-600'}`}>{type}</Badge>;
}
