import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Users,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  MoreHorizontal,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import StatsCard from '../components/ui/StatsCard';
import PageHeader from '../components/ui/PageHeader';
import { Link } from 'react-router-dom';
import { createPageUrl } from '../utils';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    base44.auth.me().then(setUser);
  }, []);

  const { data: transactions = [], isLoading: loadingTransactions } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list('-created_date', 100)
  });

  const { data: members = [], isLoading: loadingMembers } = useQuery({
    queryKey: ['members'],
    queryFn: () => base44.entities.Member.list()
  });

  // Calculs des statistiques
  const totalEntrees = transactions
    .filter(t => t.type === 'entree' && t.status === 'approved')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalSorties = transactions
    .filter(t => t.type === 'sortie' && t.status === 'approved')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const solde = totalEntrees - totalSorties;

  const pendingTransactions = transactions.filter(t => t.status === 'pending').length;

  // Données pour le graphique par mois
  const getMonthlyData = () => {
    const monthlyData = {};
    const now = new Date();
    
    for (let i = 5; i >= 0; i--) {
      const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = format(date, 'MMM yyyy', { locale: fr });
      monthlyData[key] = { name: key, entrees: 0, sorties: 0 };
    }

    transactions.forEach(t => {
      if (t.status === 'approved' && t.date) {
        const date = new Date(t.date);
        const key = format(date, 'MMM yyyy', { locale: fr });
        if (monthlyData[key]) {
          if (t.type === 'entree') {
            monthlyData[key].entrees += t.amount || 0;
          } else {
            monthlyData[key].sorties += t.amount || 0;
          }
        }
      }
    });

    return Object.values(monthlyData);
  };

  // Données pour le camembert des catégories
  const getCategoryData = () => {
    const categories = {};
    transactions
      .filter(t => t.status === 'approved')
      .forEach(t => {
        const cat = t.category || 'Autre';
        categories[cat] = (categories[cat] || 0) + (t.amount || 0);
      });
    
    return Object.entries(categories)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);
  };

  const recentTransactions = transactions.slice(0, 5);

  return (
    <div className="space-y-8">
      <PageHeader 
        title="Tableau de bord"
        subtitle={`Bienvenue, ${user?.full_name || 'Utilisateur'}`}
      />

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Solde actuel"
          value={`${solde.toLocaleString('fr-FR')} FCFA`}
          icon={Wallet}
          color={solde >= 0 ? "green" : "red"}
        />
        <StatsCard
          title="Total entrées"
          value={`${totalEntrees.toLocaleString('fr-FR')} FCFA`}
          icon={TrendingUp}
          color="blue"
        />
        <StatsCard
          title="Total sorties"
          value={`${totalSorties.toLocaleString('fr-FR')} FCFA`}
          icon={TrendingDown}
          color="orange"
        />
        <StatsCard
          title="Membres actifs"
          value={members.filter(m => m.status === 'active').length}
          icon={Users}
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Area Chart */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Évolution financière</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={getMonthlyData()}>
                  <defs>
                    <linearGradient id="colorEntrees" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorSorties" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'white', 
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.1)'
                    }}
                    formatter={(value) => [`${value.toLocaleString('fr-FR')} FCFA`]}
                  />
                  <Area
                    type="monotone"
                    dataKey="entrees"
                    stroke="#3b82f6"
                    strokeWidth={2}
                    fill="url(#colorEntrees)"
                    name="Entrées"
                  />
                  <Area
                    type="monotone"
                    dataKey="sorties"
                    stroke="#ef4444"
                    strokeWidth={2}
                    fill="url(#colorSorties)"
                    name="Sorties"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pie Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">Par catégorie</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={getCategoryData()}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {getCategoryData().map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value) => [`${value.toLocaleString('fr-FR')} FCFA`]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="mt-4 space-y-2">
              {getCategoryData().map((item, index) => (
                <div key={item.name} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <div 
                      className="w-3 h-3 rounded-full" 
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    />
                    <span className="text-gray-600">{item.name}</span>
                  </div>
                  <span className="font-medium">{item.value.toLocaleString('fr-FR')}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions & Pending */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-lg font-semibold">Transactions récentes</CardTitle>
            <Link to={createPageUrl('Transactions')}>
              <Button variant="ghost" size="sm" className="gap-2">
                Voir tout <Eye className="w-4 h-4" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentTransactions.map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                      transaction.type === 'entree' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                      {transaction.type === 'entree' ? (
                        <ArrowUpRight className="w-5 h-5 text-green-600" />
                      ) : (
                        <ArrowDownRight className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transaction.label || transaction.category}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.date && format(new Date(transaction.date), 'dd MMM yyyy', { locale: fr })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold ${
                      transaction.type === 'entree' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {transaction.type === 'entree' ? '+' : '-'}{transaction.amount?.toLocaleString('fr-FR')} FCFA
                    </p>
                    <Badge variant={
                      transaction.status === 'approved' ? 'default' :
                      transaction.status === 'pending' ? 'secondary' : 'destructive'
                    } className="text-xs">
                      {transaction.status === 'approved' ? 'Approuvé' :
                       transaction.status === 'pending' ? 'En attente' : 'Rejeté'}
                    </Badge>
                  </div>
                </div>
              ))}
              
              {recentTransactions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Aucune transaction récente
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Pending Approvals */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg font-semibold">
              En attente d'approbation
              {pendingTransactions > 0 && (
                <Badge className="ml-2 bg-orange-100 text-orange-700">
                  {pendingTransactions}
                </Badge>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {transactions.filter(t => t.status === 'pending').slice(0, 5).map((transaction) => (
                <div key={transaction.id} className="flex items-center justify-between p-3 bg-orange-50 rounded-xl border border-orange-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                      <Calendar className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{transaction.label || transaction.category}</p>
                      <p className="text-sm text-gray-500">
                        {transaction.member_name || 'Non assigné'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold text-gray-900">
                      {transaction.amount?.toLocaleString('fr-FR')} FCFA
                    </p>
                    <Badge variant="secondary" className="text-xs bg-orange-100 text-orange-700">
                      En attente
                    </Badge>
                  </div>
                </div>
              ))}
              
              {pendingTransactions === 0 && (
                <div className="text-center py-8 text-gray-500">
                  Aucune transaction en attente
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}