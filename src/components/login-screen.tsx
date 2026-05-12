'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { School, GraduationCap, Users, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';

interface LoginScreenProps {
  onLogin: (login: string, password: string) => void;
}

const demoAccounts = [
  {
    role: 'Parent',
    login: 'parent.martin.0',
    password: 'parent',
    icon: <Users className="h-8 w-8" />,
    color: 'bg-sky-50 border-sky-200 text-sky-700 hover:bg-sky-100',
    badgeColor: 'bg-sky-100 text-sky-700',
    description: 'Voir les notes, messages, paiements',
  },
  {
    role: 'Enseignant',
    login: 'j.dupont',
    password: 'prof',
    icon: <GraduationCap className="h-8 w-8" />,
    color: 'bg-violet-50 border-violet-200 text-violet-700 hover:bg-violet-100',
    badgeColor: 'bg-violet-100 text-violet-700',
    description: 'Saisir des notes et faire l\'appel',
  },
  {
    role: 'École (Admin)',
    login: 'admin',
    password: 'admin',
    icon: <School className="h-8 w-8" />,
    color: 'bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100',
    badgeColor: 'bg-emerald-100 text-emerald-700',
    description: 'Gestion complète + messagerie',
  },
];

export function LoginScreen({ onLogin }: LoginScreenProps) {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!login || !password) return;
    setLoading(true);
    await onLogin(login, password);
    setLoading(false);
  };

  const handleDemoLogin = async (demoLogin: string, demoPassword: string) => {
    setLoading(true);
    await onLogin(demoLogin, demoPassword);
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-white to-sky-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md space-y-6"
      >
        {/* Logo & Title */}
        <div className="text-center space-y-3">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
            className="mx-auto flex items-center justify-center w-16 h-16 rounded-2xl bg-emerald-600 text-white shadow-lg shadow-emerald-200"
          >
            <School className="h-9 w-9" />
          </motion.div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">ÉCOLE MANAGER</h1>
            <p className="text-gray-500 mt-1">Système de Gestion Scolaire</p>
          </div>
        </div>

        {/* Demo Account Cards */}
        <div className="space-y-2">
          <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider text-center">
            Comptes de démonstration
          </p>
          <div className="grid grid-cols-1 gap-3">
            {demoAccounts.map((account) => (
              <motion.button
                key={account.role}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleDemoLogin(account.login, account.password)}
                disabled={loading}
                className={`text-left p-3 rounded-xl border-2 transition-all duration-200 cursor-pointer ${account.color}`}
              >
                <div className="flex items-center gap-3">
                  <div className="shrink-0">{account.icon}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-sm">{account.role}</span>
                      <Badge className={`text-[10px] ${account.badgeColor}`}>
                        {account.login} / {account.password}
                      </Badge>
                    </div>
                    <p className="text-xs opacity-70 mt-0.5">{account.description}</p>
                  </div>
                  <ArrowRight className="h-4 w-4 opacity-50 shrink-0" />
                </div>
              </motion.button>
            ))}
          </div>
        </div>

        {/* Login Form */}
        <Card className="shadow-lg">
          <CardContent className="p-6">
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="text-center mb-2">
                <h2 className="text-lg font-semibold text-gray-900">Connexion</h2>
                <p className="text-sm text-gray-500">Entrez vos identifiants</p>
              </div>

              <div className="space-y-3">
                <div className="space-y-1.5">
                  <Label htmlFor="login">Identifiant</Label>
                  <Input
                    id="login"
                    placeholder="Votre identifiant"
                    value={login}
                    onChange={(e) => setLogin(e.target.value)}
                    autoComplete="username"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="password">Mot de passe</Label>
                  <div className="relative">
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="Votre mot de passe"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      autoComplete="current-password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <Button
                type="submit"
                disabled={!login || !password || loading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-5 w-5 border-2 border-white border-t-transparent" />
                ) : (
                  'Se connecter'
                )}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-xs text-gray-400">
          © {new Date().getFullYear()} ÉCOLE MANAGER — Tous droits réservés
        </p>
      </motion.div>
    </div>
  );
}
