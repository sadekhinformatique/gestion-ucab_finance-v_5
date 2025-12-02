import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { Button } from "@/components/ui/button";
import { 
  Wallet, 
  ArrowRight, 
  Shield, 
  BarChart3, 
  Users, 
  FileText,
  CheckCircle2,
  Sparkles
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Home() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const settings = await base44.entities.AppSettings.list();
      return settings[0] || { app_name: "SAS Contrôle Financier" };
    }
  });

  useEffect(() => {
    const checkAuth = async () => {
      const auth = await base44.auth.isAuthenticated();
      setIsAuthenticated(auth);
      setLoading(false);
    };
    checkAuth();
  }, []);

  const features = [
    {
      icon: Wallet,
      title: "Gestion des finances",
      description: "Suivez toutes les entrées et sorties d'argent avec des reçus numériques automatiques."
    },
    {
      icon: Shield,
      title: "Sécurité & Rôles",
      description: "Système de permissions avec Président, Trésorier et Membres pour un contrôle optimal."
    },
    {
      icon: BarChart3,
      title: "Tableaux de bord",
      description: "Visualisez vos statistiques financières en temps réel avec des graphiques interactifs."
    },
    {
      icon: FileText,
      title: "Rapports PDF",
      description: "Générez automatiquement des bilans mensuels et annuels exportables en PDF."
    },
    {
      icon: Users,
      title: "Gestion des membres",
      description: "Profils complets avec historique des cotisations et remboursements."
    },
    {
      icon: CheckCircle2,
      title: "Approbations",
      description: "Workflow d'approbation pour les dépenses avec validation multi-niveaux."
    }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-lg border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              {appSettings?.logo_url ? (
                <img src={appSettings.logo_url} alt="Logo" className="w-10 h-10 object-contain" />
              ) : (
                <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
              )}
              <span className="font-bold text-xl text-gray-900">
                {appSettings?.app_name || "SAS Contrôle Financier"}
              </span>
            </div>
            
            <div className="flex items-center gap-4">
              {loading ? (
                <div className="w-24 h-10 bg-gray-200 animate-pulse rounded-lg" />
              ) : isAuthenticated ? (
                <Link to={createPageUrl('Dashboard')}>
                  <Button className="bg-blue-600 hover:bg-blue-700 gap-2">
                    Tableau de bord
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </Link>
              ) : (
                <Button 
                  onClick={() => base44.auth.redirectToLogin(createPageUrl('Dashboard'))}
                  className="bg-blue-600 hover:bg-blue-700 gap-2"
                >
                  Connexion
                  <ArrowRight className="w-4 h-4" />
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="inline-flex items-center gap-2 px-4 py-2 bg-blue-100 text-blue-700 rounded-full text-sm font-medium mb-8">
                <Sparkles className="w-4 h-4" />
                Système de gestion financière associative
              </div>
              
              <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6 leading-tight">
                Contrôle financier{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  simple et transparent
                </span>
              </h1>
              
              <p className="text-xl text-gray-600 mb-10 leading-relaxed">
                Gérez les finances de votre association avec un système automatisé, 
                des rapports détaillés et une transparence totale pour tous les membres.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                {isAuthenticated ? (
                  <Link to={createPageUrl('Dashboard')}>
                    <Button size="lg" className="bg-blue-600 hover:bg-blue-700 gap-2 px-8 h-14 text-lg">
                      Accéder au tableau de bord
                      <ArrowRight className="w-5 h-5" />
                    </Button>
                  </Link>
                ) : (
                  <Button 
                    size="lg" 
                    onClick={() => base44.auth.redirectToLogin(createPageUrl('Dashboard'))}
                    className="bg-blue-600 hover:bg-blue-700 gap-2 px-8 h-14 text-lg"
                  >
                    Commencer maintenant
                    <ArrowRight className="w-5 h-5" />
                  </Button>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Fonctionnalités complètes
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Tout ce dont vous avez besoin pour gérer efficacement les finances de votre association.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="p-6 bg-gray-50 rounded-2xl hover:shadow-lg transition-all duration-300 group"
              >
                <div className="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center mb-4 group-hover:bg-blue-600 transition-colors">
                  <feature.icon className="w-7 h-7 text-blue-600 group-hover:text-white transition-colors" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-3xl p-12 text-white">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">
              Prêt à commencer ?
            </h2>
            <p className="text-xl text-blue-100 mb-8">
              Rejoignez votre association et commencez à gérer vos finances efficacement.
            </p>
            {isAuthenticated ? (
              <Link to={createPageUrl('Dashboard')}>
                <Button size="lg" variant="secondary" className="gap-2 px-8 h-14 text-lg">
                  Aller au tableau de bord
                  <ArrowRight className="w-5 h-5" />
                </Button>
              </Link>
            ) : (
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => base44.auth.redirectToLogin(createPageUrl('Dashboard'))}
                className="gap-2 px-8 h-14 text-lg"
              >
                Se connecter
                <ArrowRight className="w-5 h-5" />
              </Button>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t bg-white">
        <div className="max-w-7xl mx-auto text-center text-gray-600">
          <p>© {new Date().getFullYear()} {appSettings?.app_name || "SAS Contrôle Financier"}. Tous droits réservés.</p>
        </div>
      </footer>
    </div>
  );
}