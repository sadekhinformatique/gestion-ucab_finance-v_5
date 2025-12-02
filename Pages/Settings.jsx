import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Settings as SettingsIcon,
  Users,
  ArrowRightLeft,
  UserCircle,
  Palette,
  Upload,
  Trash2,
  Save,
  Edit,
  Shield,
  Image,
  Building
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import PageHeader from '../components/ui/PageHeader';
import StatsCard from '../components/ui/StatsCard';

export default function Settings() {
  const [user, setUser] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleteType, setDeleteType] = useState(null);
  const [appFormData, setAppFormData] = useState({
    app_name: '',
    association_name: '',
    contact_email: '',
    contact_phone: '',
    primary_color: '#1e40af'
  });
  const [logoFile, setLogoFile] = useState(null);
  const [savingApp, setSavingApp] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    base44.auth.me().then(setUser);
  }, []);

  const isAdmin = user?.role === 'admin';

  const { data: users = [] } = useQuery({
    queryKey: ['users'],
    queryFn: () => base44.entities.User.list(),
    enabled: isAdmin
  });

  const { data: members = [] } = useQuery({
    queryKey: ['members'],
    queryFn: () => base44.entities.Member.list()
  });

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list()
  });

  const { data: appSettings, isLoading: loadingSettings } = useQuery({
    queryKey: ['appSettings'],
    queryFn: async () => {
      const settings = await base44.entities.AppSettings.list();
      return settings[0] || null;
    }
  });

  useEffect(() => {
    if (appSettings) {
      setAppFormData({
        app_name: appSettings.app_name || 'SAS Contrôle Financier',
        association_name: appSettings.association_name || '',
        contact_email: appSettings.contact_email || '',
        contact_phone: appSettings.contact_phone || '',
        primary_color: appSettings.primary_color || '#1e40af'
      });
    }
  }, [appSettings]);

  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.User.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
  });

  const deleteUserMutation = useMutation({
    mutationFn: (id) => base44.entities.User.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['users'] })
  });

  const deleteMemberMutation = useMutation({
    mutationFn: (id) => base44.entities.Member.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['members'] })
  });

  const deleteTransactionMutation = useMutation({
    mutationFn: (id) => base44.entities.Transaction.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['transactions'] })
  });

  const handleDelete = async () => {
    if (!deleteTarget || !deleteType) return;
    
    if (deleteType === 'user') {
      await deleteUserMutation.mutateAsync(deleteTarget);
    } else if (deleteType === 'member') {
      await deleteMemberMutation.mutateAsync(deleteTarget);
    } else if (deleteType === 'transaction') {
      await deleteTransactionMutation.mutateAsync(deleteTarget);
    }
    
    setDeleteTarget(null);
    setDeleteType(null);
  };

  const handleRoleChange = (userId, newRole) => {
    if (userId === user?.id) return; // Can't change own role
    updateUserMutation.mutate({ id: userId, data: { role: newRole } });
  };

  const handleSaveAppSettings = async () => {
    setSavingApp(true);
    
    let logo_url = appSettings?.logo_url || '';
    
    if (logoFile) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: logoFile });
      logo_url = file_url;
    }

    const data = {
      ...appFormData,
      logo_url
    };

    if (appSettings) {
      await base44.entities.AppSettings.update(appSettings.id, data);
    } else {
      await base44.entities.AppSettings.create(data);
    }

    queryClient.invalidateQueries({ queryKey: ['appSettings'] });
    setLogoFile(null);
    setSavingApp(false);
  };

  const handleRemoveLogo = async () => {
    if (appSettings) {
      await base44.entities.AppSettings.update(appSettings.id, { logo_url: '' });
      queryClient.invalidateQueries({ queryKey: ['appSettings'] });
    }
  };

  // Stats
  const totalEntrees = transactions
    .filter(t => t.type === 'entree' && t.status === 'approved')
    .reduce((sum, t) => sum + (t.amount || 0), 0);
  
  const totalSorties = transactions
    .filter(t => t.type === 'sortie' && t.status === 'approved')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <Card className="p-8 text-center">
          <Shield className="w-16 h-16 mx-auto mb-4 text-gray-300" />
          <h2 className="text-xl font-bold text-gray-900 mb-2">Accès restreint</h2>
          <p className="text-gray-500">Cette page est réservée aux administrateurs.</p>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Paramétrage"
        subtitle="Configurez tous les aspects du système"
      />

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatsCard
          title="Utilisateurs"
          value={users.length}
          icon={Users}
          color="blue"
        />
        <StatsCard
          title="Membres"
          value={members.length}
          icon={UserCircle}
          color="purple"
        />
        <StatsCard
          title="Transactions"
          value={transactions.length}
          icon={ArrowRightLeft}
          color="green"
        />
        <StatsCard
          title="Solde total"
          value={`${(totalEntrees - totalSorties).toLocaleString('fr-FR')}`}
          icon={SettingsIcon}
          color="orange"
        />
      </div>

      {/* Tabs */}
      <Card>
        <Tabs defaultValue="app">
          <CardHeader className="pb-0">
            <TabsList className="grid grid-cols-4 w-full max-w-lg">
              <TabsTrigger value="app">Application</TabsTrigger>
              <TabsTrigger value="users">Utilisateurs</TabsTrigger>
              <TabsTrigger value="members">Membres</TabsTrigger>
              <TabsTrigger value="transactions">Transactions</TabsTrigger>
            </TabsList>
          </CardHeader>

          <CardContent className="pt-6">
            {/* App Settings Tab */}
            <TabsContent value="app" className="mt-0">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Building className="w-5 h-5" />
                      Informations de l'application
                    </h3>
                    
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <Label>Nom de l'application</Label>
                        <Input
                          value={appFormData.app_name}
                          onChange={(e) => setAppFormData({ ...appFormData, app_name: e.target.value })}
                          placeholder="SAS Contrôle Financier"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Nom de l'association</Label>
                        <Input
                          value={appFormData.association_name}
                          onChange={(e) => setAppFormData({ ...appFormData, association_name: e.target.value })}
                          placeholder="Nom de votre association"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Email de contact</Label>
                        <Input
                          type="email"
                          value={appFormData.contact_email}
                          onChange={(e) => setAppFormData({ ...appFormData, contact_email: e.target.value })}
                          placeholder="contact@association.com"
                        />
                      </div>

                      <div className="space-y-2">
                        <Label>Téléphone de contact</Label>
                        <Input
                          value={appFormData.contact_phone}
                          onChange={(e) => setAppFormData({ ...appFormData, contact_phone: e.target.value })}
                          placeholder="+221 XX XXX XX XX"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Image className="w-5 h-5" />
                      Logo de l'application
                    </h3>
                    
                    <div className="space-y-4">
                      {appSettings?.logo_url && (
                        <div className="relative inline-block">
                          <img 
                            src={appSettings.logo_url} 
                            alt="Logo" 
                            className="w-32 h-32 object-contain border rounded-xl p-2"
                          />
                          <Button
                            variant="destructive"
                            size="icon"
                            className="absolute -top-2 -right-2 h-8 w-8"
                            onClick={handleRemoveLogo}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      )}
                      
                      <div className="flex items-center gap-4">
                        <Input
                          type="file"
                          accept="image/*"
                          onChange={(e) => setLogoFile(e.target.files[0])}
                          className="hidden"
                          id="logo-upload"
                        />
                        <label
                          htmlFor="logo-upload"
                          className="flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                        >
                          <Upload className="w-4 h-4" />
                          {logoFile ? logoFile.name : "Télécharger un logo"}
                        </label>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                      <Palette className="w-5 h-5" />
                      Couleur principale
                    </h3>
                    
                    <div className="flex items-center gap-4">
                      <Input
                        type="color"
                        value={appFormData.primary_color}
                        onChange={(e) => setAppFormData({ ...appFormData, primary_color: e.target.value })}
                        className="w-16 h-10 p-1 cursor-pointer"
                      />
                      <Input
                        value={appFormData.primary_color}
                        onChange={(e) => setAppFormData({ ...appFormData, primary_color: e.target.value })}
                        className="w-32"
                      />
                    </div>
                  </div>

                  <Button 
                    onClick={handleSaveAppSettings} 
                    disabled={savingApp}
                    className="bg-blue-600 hover:bg-blue-700 gap-2"
                  >
                    <Save className="w-4 h-4" />
                    {savingApp ? "Enregistrement..." : "Enregistrer les paramètres"}
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Users Tab */}
            <TabsContent value="users" className="mt-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead>Utilisateur</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Rôle</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {users.map((u) => (
                      <TableRow key={u.id}>
                        <TableCell className="font-medium">{u.full_name || '-'}</TableCell>
                        <TableCell>{u.email}</TableCell>
                        <TableCell>
                          <Select 
                            value={u.role} 
                            onValueChange={(v) => handleRoleChange(u.id, v)}
                            disabled={u.id === user?.id}
                          >
                            <SelectTrigger className="w-32">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="admin">Admin</SelectItem>
                              <SelectItem value="user">Membre</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell className="text-right">
                          {u.id !== user?.id && (
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => {
                                setDeleteTarget(u.id);
                                setDeleteType('user');
                              }}
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          )}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Members Tab */}
            <TabsContent value="members" className="mt-0">
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead>Identifiant</TableHead>
                      <TableHead>Nom complet</TableHead>
                      <TableHead>Filière</TableHead>
                      <TableHead>Niveau</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {members.map((m) => (
                      <TableRow key={m.id}>
                        <TableCell className="font-medium">{m.identifier}</TableCell>
                        <TableCell>{m.first_name} {m.last_name}</TableCell>
                        <TableCell>{m.filiere || '-'}</TableCell>
                        <TableCell>{m.niveau || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={m.status === 'active' ? 'default' : 'secondary'}
                            className={m.status === 'active' ? 'bg-green-100 text-green-700' : ''}>
                            {m.status === 'active' ? 'Actif' : 'Inactif'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setDeleteTarget(m.id);
                              setDeleteType('member');
                            }}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>

            {/* Transactions Tab */}
            <TabsContent value="transactions" className="mt-0">
              <div className="overflow-x-auto max-h-[500px]">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-gray-50">
                      <TableHead>Date</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Catégorie</TableHead>
                      <TableHead>Montant</TableHead>
                      <TableHead>Statut</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {transactions.slice(0, 50).map((t) => (
                      <TableRow key={t.id}>
                        <TableCell className="font-medium">{t.date || '-'}</TableCell>
                        <TableCell>
                          <Badge variant={t.type === 'entree' ? 'default' : 'destructive'}
                            className={t.type === 'entree' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                            {t.type === 'entree' ? 'Entrée' : 'Sortie'}
                          </Badge>
                        </TableCell>
                        <TableCell>{t.category}</TableCell>
                        <TableCell className="font-semibold">
                          {t.amount?.toLocaleString('fr-FR')} FCFA
                        </TableCell>
                        <TableCell>
                          <Badge variant={
                            t.status === 'approved' ? 'default' :
                            t.status === 'pending' ? 'secondary' : 'destructive'
                          }>
                            {t.status === 'approved' ? 'Approuvé' :
                             t.status === 'pending' ? 'En attente' : 'Rejeté'}
                          </Badge>
                        </TableCell>
                        <TableCell className="text-right">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setDeleteTarget(t.id);
                              setDeleteType('transaction');
                            }}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            </TabsContent>
          </CardContent>
        </Tabs>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmer la suppression ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. L'élément sera définitivement supprimé du système.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Annuler</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-red-600 hover:bg-red-700">
              Supprimer
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}