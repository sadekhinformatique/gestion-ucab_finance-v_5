import React, { useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery } from '@tanstack/react-query';
import { format, subMonths, eachMonthOfInterval } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  FileText,
  Download,
  Calendar,
  TrendingUp,
  TrendingDown,
  Wallet,
  PieChart as PieChartIcon,
  BarChart3
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import PageHeader from '../Components/ui/PageHeader';
import StatsCard from '../Components/ui/StatsCard';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899', '#06b6d4', '#84cc16'];

export default function Reports() {
  const [reportType, setReportType] = useState('monthly');
  const [selectedMonth, setSelectedMonth] = useState(format(new Date(), 'yyyy-MM'));
  const [selectedYear, setSelectedYear] = useState(format(new Date(), 'yyyy'));

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list()
  });

  const { data: appSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const settings = await base44.entities.AppSettings.list();
      return settings[0] || { app_name: "SAS Contrôle Financier" };
    }
  });

  // Filter transactions by period
  const getFilteredTransactions = () => {
    return transactions.filter(t => {
      if (!t.date || t.status !== 'approved') return false;
      const date = new Date(t.date);

      if (reportType === 'monthly') {
        const [year, month] = selectedMonth.split('-');
        return date.getFullYear() === parseInt(year) && date.getMonth() === parseInt(month) - 1;
      } else {
        return date.getFullYear() === parseInt(selectedYear);
      }
    });
  };

  const filteredTransactions = getFilteredTransactions();

  // Calculate stats
  const totalEntrees = filteredTransactions
    .filter(t => t.type === 'entree')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalSorties = filteredTransactions
    .filter(t => t.type === 'sortie')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const solde = totalEntrees - totalSorties;

  // Category breakdown
  const getCategoryData = () => {
    const categories = {};
    filteredTransactions.forEach(t => {
      const cat = t.category || 'Autre';
      if (!categories[cat]) {
        categories[cat] = { name: cat, entrees: 0, sorties: 0 };
      }
      if (t.type === 'entree') {
        categories[cat].entrees += t.amount || 0;
      } else {
        categories[cat].sorties += t.amount || 0;
      }
    });
    return Object.values(categories);
  };

  // Entry categories for pie chart
  const getEntryCategoryData = () => {
    const categories = {};
    filteredTransactions
      .filter(t => t.type === 'entree')
      .forEach(t => {
        const cat = t.category || 'Autre';
        categories[cat] = (categories[cat] || 0) + (t.amount || 0);
      });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  // Exit categories for pie chart
  const getExitCategoryData = () => {
    const categories = {};
    filteredTransactions
      .filter(t => t.type === 'sortie')
      .forEach(t => {
        const cat = t.category || 'Autre';
        categories[cat] = (categories[cat] || 0) + (t.amount || 0);
      });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  };

  // Monthly data for annual report
  const getMonthlyData = () => {
    const year = parseInt(selectedYear);
    const months = eachMonthOfInterval({
      start: new Date(year, 0, 1),
      end: new Date(year, 11, 31)
    });

    return months.map(month => {
      const monthTransactions = transactions.filter(t => {
        if (!t.date || t.status !== 'approved') return false;
        const date = new Date(t.date);
        return date.getFullYear() === year && date.getMonth() === month.getMonth();
      });

      const entrees = monthTransactions
        .filter(t => t.type === 'entree')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      const sorties = monthTransactions
        .filter(t => t.type === 'sortie')
        .reduce((sum, t) => sum + (t.amount || 0), 0);

      return {
        name: format(month, 'MMM', { locale: fr }),
        entrees,
        sorties
      };
    });
  };

  // Generate months for select
  const months = [];
  for (let i = 0; i < 12; i++) {
    const date = subMonths(new Date(), i);
    months.push({
      value: format(date, 'yyyy-MM'),
      label: format(date, 'MMMM yyyy', { locale: fr })
    });
  }

  // Generate years for select
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear - i);

  // Generate PDF report
  const generatePDF = async () => {
    const periodLabel = reportType === 'monthly'
      ? format(new Date(selectedMonth + '-01'), 'MMMM yyyy', { locale: fr })
      : selectedYear;

    const reportContent = `
RAPPORT FINANCIER - ${appSettings?.app_name || 'SAS Contrôle Financier'}
${reportType === 'monthly' ? 'BILAN MENSUEL' : 'BILAN ANNUEL'}
Période : ${periodLabel}
Date de génération : ${format(new Date(), 'dd/MM/yyyy à HH:mm', { locale: fr })}

═══════════════════════════════════════════════════════

RÉSUMÉ FINANCIER
─────────────────────────────────────────────────────
Total des entrées :     ${totalEntrees.toLocaleString('fr-FR')} FCFA
Total des sorties :     ${totalSorties.toLocaleString('fr-FR')} FCFA
Solde de la période :   ${solde.toLocaleString('fr-FR')} FCFA

═══════════════════════════════════════════════════════

DÉTAIL DES ENTRÉES PAR CATÉGORIE
─────────────────────────────────────────────────────
${getEntryCategoryData().map(c => `${c.name.padEnd(25)} ${c.value.toLocaleString('fr-FR').padStart(15)} FCFA`).join('\n')}

═══════════════════════════════════════════════════════

DÉTAIL DES SORTIES PAR CATÉGORIE
─────────────────────────────────────────────────────
${getExitCategoryData().map(c => `${c.name.padEnd(25)} ${c.value.toLocaleString('fr-FR').padStart(15)} FCFA`).join('\n')}

═══════════════════════════════════════════════════════

LISTE DES TRANSACTIONS (${filteredTransactions.length})
─────────────────────────────────────────────────────
${filteredTransactions.map(t =>
      `${t.date ? format(new Date(t.date), 'dd/MM/yyyy') : 'N/A'} | ${t.type === 'entree' ? '+' : '-'}${t.amount?.toLocaleString('fr-FR')} FCFA | ${t.category} | ${t.label || '-'}`
    ).join('\n')}

═══════════════════════════════════════════════════════

Rapport généré automatiquement par ${appSettings?.app_name || 'SAS Contrôle Financier'}
    `;

    // Create and download text file
    const blob = new Blob([reportContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `rapport-${reportType}-${reportType === 'monthly' ? selectedMonth : selectedYear}.txt`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Rapports financiers"
        subtitle="Consultez et exportez les bilans financiers"
      />

      {/* Report Type Selection */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center">
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span className="text-sm font-medium text-gray-700">Type de rapport :</span>
            </div>

            <Select value={reportType} onValueChange={setReportType}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="monthly">Bilan mensuel</SelectItem>
                <SelectItem value="annual">Bilan annuel</SelectItem>
              </SelectContent>
            </Select>

            {reportType === 'monthly' ? (
              <Select value={selectedMonth} onValueChange={setSelectedMonth}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map(m => (
                    <SelectItem key={m.value} value={m.value}>{m.label}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger className="w-full md:w-48">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {years.map(y => (
                    <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

            <Button onClick={generatePDF} className="bg-blue-600 hover:bg-blue-700 gap-2 ml-auto">
              <Download className="w-4 h-4" />
              Exporter le rapport
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <StatsCard
          title="Total entrées"
          value={`${totalEntrees.toLocaleString('fr-FR')} FCFA`}
          icon={TrendingUp}
          color="green"
        />
        <StatsCard
          title="Total sorties"
          value={`${totalSorties.toLocaleString('fr-FR')} FCFA`}
          icon={TrendingDown}
          color="red"
        />
        <StatsCard
          title="Solde période"
          value={`${solde.toLocaleString('fr-FR')} FCFA`}
          icon={Wallet}
          color={solde >= 0 ? "blue" : "orange"}
        />
        <StatsCard
          title="Transactions"
          value={filteredTransactions.length}
          icon={FileText}
          color="purple"
        />
      </div>

      {/* Charts */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Bar Chart - Categories */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <BarChart3 className="w-5 h-5" />
              {reportType === 'monthly' ? 'Par catégorie' : 'Évolution mensuelle'}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={reportType === 'monthly' ? getCategoryData() : getMonthlyData()}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="name" stroke="#9ca3af" fontSize={12} />
                  <YAxis stroke="#9ca3af" fontSize={12} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: 'white',
                      border: '1px solid #e5e7eb',
                      borderRadius: '12px'
                    }}
                    formatter={(value) => [`${value.toLocaleString('fr-FR')} FCFA`]}
                  />
                  <Legend />
                  <Bar dataKey="entrees" name="Entrées" fill="#10b981" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="sorties" name="Sorties" fill="#ef4444" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Pie Charts */}
        <div className="space-y-6">
          {/* Entries Pie */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-green-600" />
                Répartition des entrées
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                {getEntryCategoryData().length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getEntryCategoryData()}
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        labelLine={false}
                      >
                        {getEntryCategoryData().map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value.toLocaleString('fr-FR')} FCFA`]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    Aucune entrée pour cette période
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Exits Pie */}
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-lg flex items-center gap-2">
                <PieChartIcon className="w-5 h-5 text-red-600" />
                Répartition des sorties
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="h-48">
                {getExitCategoryData().length > 0 ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={getExitCategoryData()}
                        cx="50%"
                        cy="50%"
                        outerRadius={70}
                        dataKey="value"
                        label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                        labelLine={false}
                      >
                        {getExitCategoryData().map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [`${value.toLocaleString('fr-FR')} FCFA`]} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-full flex items-center justify-center text-gray-500">
                    Aucune sortie pour cette période
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Transactions List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">
            Transactions de la période ({filteredTransactions.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2 max-h-[400px] overflow-y-auto">
            {filteredTransactions.map((t) => (
              <div key={t.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${t.type === 'entree' ? 'bg-green-100' : 'bg-red-100'
                    }`}>
                    {t.type === 'entree' ? (
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    ) : (
                      <TrendingDown className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{t.label || t.category}</p>
                    <p className="text-sm text-gray-500">
                      {t.date && format(new Date(t.date), 'dd/MM/yyyy', { locale: fr })} • {t.category}
                    </p>
                  </div>
                </div>
                <p className={`font-semibold ${t.type === 'entree' ? 'text-green-600' : 'text-red-600'}`}>
                  {t.type === 'entree' ? '+' : '-'}{t.amount?.toLocaleString('fr-FR')} FCFA
                </p>
              </div>
            ))}

            {filteredTransactions.length === 0 && (
              <div className="text-center py-12 text-gray-500">
                <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                <p>Aucune transaction pour cette période</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}