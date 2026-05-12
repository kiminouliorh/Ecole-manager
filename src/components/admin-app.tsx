'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  GraduationCap,
  BookOpen,
  CalendarCheck,
  DollarSign,
  Clock,
  Send,
  Menu,
  X,
  School,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dashboard } from '@/components/dashboard';
import { Students } from '@/components/students';
import { Grades } from '@/components/grades';
import { Attendance } from '@/components/attendance';
import { Payments } from '@/components/payments';
import { Timetable } from '@/components/timetable';
import { Messaging } from '@/components/messaging';

export type TabId = 'dashboard' | 'students' | 'grades' | 'attendance' | 'payments' | 'timetable' | 'messaging';

interface User {
  id: string;
  login: string;
  firstName: string;
  lastName: string;
  role: string;
  phone: string | null;
  email: string | null;
}

interface AdminAppProps {
  user: User;
  onLogout: () => void;
}

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Tableau de Bord', icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: 'students', label: 'Élèves', icon: <GraduationCap className="h-5 w-5" /> },
  { id: 'grades', label: 'Notes & Bulletins', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'attendance', label: 'Présence', icon: <CalendarCheck className="h-5 w-5" /> },
  { id: 'payments', label: 'Paiements', icon: <DollarSign className="h-5 w-5" /> },
  { id: 'timetable', label: 'Emploi du temps', icon: <Clock className="h-5 w-5" /> },
  { id: 'messaging', label: 'Messagerie', icon: <Send className="h-5 w-5" /> },
];

export function AdminApp({ user, onLogout }: AdminAppProps) {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [mobileOpen, setMobileOpen] = useState(false);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'students':
        return <Students />;
      case 'grades':
        return <Grades />;
      case 'attendance':
        return <Attendance />;
      case 'payments':
        return <Payments />;
      case 'timetable':
        return <Timetable />;
      case 'messaging':
        return <Messaging userId={user.id} />;
      default:
        return <Dashboard />;
    }
  };

  const getTabTitle = () => {
    switch (activeTab) {
      case 'dashboard': return 'Tableau de Bord';
      case 'students': return 'Gestion des Élèves';
      case 'grades': return 'Notes & Bulletins';
      case 'attendance': return 'Gestion de Présence';
      case 'payments': return 'Gestion des Paiements';
      case 'timetable': return 'Emploi du Temps';
      case 'messaging': return 'Messagerie';
      default: return 'Tableau de Bord';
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
              <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-emerald-600 text-white">
                <School className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-lg font-bold text-gray-900 leading-tight">ÉCOLE</h1>
                <p className="text-xs font-semibold text-emerald-600 tracking-wider">MANAGER</p>
              </div>
            </div>
            <button
              onClick={() => setMobileOpen(false)}
              className="p-1 rounded-md hover:bg-gray-100 md:hidden"
              aria-label="Fermer le menu"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileOpen(false);
                }}
                className={cn(
                  'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200',
                  activeTab === item.id
                    ? 'bg-emerald-50 text-emerald-700 shadow-sm'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                )}
              >
                <span className={cn(
                  'flex items-center justify-center',
                  activeTab === item.id ? 'text-emerald-600' : 'text-gray-400'
                )}>
                  {item.icon}
                </span>
                {item.label}
              </button>
            ))}
          </nav>

          {/* Footer */}
          <div className="p-4 border-t border-gray-100 space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center">
                <span className="text-sm font-bold text-emerald-700">
                  {user.firstName[0]}{user.lastName[0]}
                </span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{user.firstName} {user.lastName}</p>
                <div className="flex items-center gap-1">
                  <Badge className="bg-emerald-100 text-emerald-700 text-[10px]">Admin</Badge>
                  <p className="text-xs text-gray-500 truncate">{user.email}</p>
                </div>
              </div>
            </div>
            <Button variant="outline" className="w-full text-red-600 hover:bg-red-50 hover:text-red-700" onClick={onLogout}>
              Déconnexion
            </Button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3">
            <div className="flex items-center gap-3 pl-12 md:pl-0">
              <h2 className="text-lg font-semibold text-gray-900">
                {getTabTitle()}
              </h2>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-400 hidden sm:block">
                {new Date().toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
              </span>
            </div>
          </div>
        </header>

        {/* Page Content */}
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

        {/* Footer */}
        <footer className="border-t border-gray-200 bg-white mt-auto">
          <div className="px-4 sm:px-6 py-4 text-center">
            <p className="text-xs text-gray-400">
              ÉCOLE MANAGER © {new Date().getFullYear()} — Système de Gestion Scolaire
            </p>
          </div>
        </footer>
      </main>
    </div>
  );
}
