'use client';

import { useState, useEffect, useCallback } from 'react';
import { Toaster, toast } from 'sonner';
import dynamic from 'next/dynamic';

const LoginScreen = dynamic(
  () => import('@/components/login-screen').then(m => ({ default: m.LoginScreen })),
  { ssr: false }
);
const ParentApp = dynamic(
  () => import('@/components/parent-app').then(m => ({ default: m.ParentApp })),
  { ssr: false }
);
const TeacherApp = dynamic(
  () => import('@/components/teacher-app').then(m => ({ default: m.TeacherApp })),
  { ssr: false }
);
const AdminApp = dynamic(
  () => import('@/components/admin-app').then(m => ({ default: m.AdminApp })),
  { ssr: false }
);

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
  avatar: string | null;
  teacherId: string | null;
  parentId: string | null;
  teacher?: { id: string; firstName: string; lastName: string; subject: string | null } | null;
  children?: Child[];
}

function getStoredUser(): User | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved = localStorage.getItem('ecole_user');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export default function Home() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    requestAnimationFrame(() => {
      if (!cancelled) {
        const stored = getStoredUser();
        setUser(stored);
        setLoading(false);
      }
    });
    return () => { cancelled = true; };
  }, []);

  const handleLogin = async (login: string, password: string) => {
    try {
      const res = await fetch('/api/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ login, password }),
      });
      if (res.ok) {
        const userData = await res.json();
        setUser(userData);
        localStorage.setItem('ecole_user', JSON.stringify(userData));
        toast.success(`Bienvenue ${userData.firstName} ${userData.lastName} !`);
      } else {
        toast.error('Identifiants incorrects');
      }
    } catch {
      toast.error('Erreur de connexion');
    }
  };

  const handleLogout = () => {
    setUser(null);
    localStorage.removeItem('ecole_user');
    toast.info('Déconnexion réussie');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-600 border-t-transparent"></div>
      </div>
    );
  }

  return (
    <>
      {!user ? (
        <LoginScreen onLogin={handleLogin} />
      ) : user.role === 'parent' ? (
        <ParentApp user={user} onLogout={handleLogout} />
      ) : user.role === 'teacher' ? (
        <TeacherApp user={user} onLogout={handleLogout} />
      ) : (
        <AdminApp user={user} onLogout={handleLogout} />
      )}
      <Toaster position="top-right" richColors closeButton />
    </>
  );
}
