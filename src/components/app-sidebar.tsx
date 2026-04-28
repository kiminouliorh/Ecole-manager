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
  Menu,
  X,
  School,
} from 'lucide-react';
import { cn } from '@/lib/utils';

export type TabId = 'dashboard' | 'students' | 'grades' | 'attendance' | 'payments' | 'timetable';

interface SidebarProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
}

const navItems: { id: TabId; label: string; icon: React.ReactNode }[] = [
  { id: 'dashboard', label: 'Tableau de bord', icon: <LayoutDashboard className="h-5 w-5" /> },
  { id: 'students', label: 'Élèves', icon: <GraduationCap className="h-5 w-5" /> },
  { id: 'grades', label: 'Notes & Bulletins', icon: <BookOpen className="h-5 w-5" /> },
  { id: 'attendance', label: 'Présence', icon: <CalendarCheck className="h-5 w-5" /> },
  { id: 'payments', label: 'Paiements', icon: <DollarSign className="h-5 w-5" /> },
  { id: 'timetable', label: 'Emploi du temps', icon: <Clock className="h-5 w-5" /> },
];

export function AppSidebar({ activeTab, onTabChange }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Mobile hamburger button */}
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
          {/* Logo / App name */}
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
                  onTabChange(item.id);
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
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-emerald-100 flex items-center justify-center">
                <span className="text-sm font-bold text-emerald-700">AD</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">Administrateur</p>
                <p className="text-xs text-gray-500 truncate">admin@ecole.fr</p>
              </div>
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}
