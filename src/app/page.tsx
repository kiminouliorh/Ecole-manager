'use client';

import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Toaster } from 'sonner';
import { AppSidebar, type TabId } from '@/components/app-sidebar';
import { Dashboard } from '@/components/dashboard';
import { Students } from '@/components/students';
import { Grades } from '@/components/grades';
import { Attendance } from '@/components/attendance';
import { Payments } from '@/components/payments';
import { Timetable } from '@/components/timetable';

function PageContent() {
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');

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
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Sidebar */}
      <AppSidebar activeTab={activeTab} onTabChange={setActiveTab} />

      {/* Main Content */}
      <main className="flex-1 min-h-screen">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-200">
          <div className="flex items-center justify-between px-4 sm:px-6 py-3">
            <div className="flex items-center gap-3 pl-12 md:pl-0">
              <h2 className="text-lg font-semibold text-gray-900 capitalize">
                {activeTab === 'grades' ? 'Notes & Bulletins' : activeTab === 'students' ? 'Gestion des Élèves' : activeTab === 'attendance' ? 'Gestion de Présence' : activeTab === 'payments' ? 'Gestion des Paiements' : activeTab === 'timetable' ? 'Emploi du Temps' : 'Tableau de Bord'}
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

      <Toaster position="top-right" richColors closeButton />
    </div>
  );
}

export default function Home() {
  return <PageContent />;
}
