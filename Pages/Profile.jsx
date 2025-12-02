import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  User,
  Mail,
  Phone,
  Calendar,
  GraduationCap,
  Camera,
  Edit,
  Save,
  X,
  ArrowUpRight,
  ArrowDownRight,
  Wallet,
  FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PageHeader from '../components/ui/PageHeader';
import StatsCard from '../components/ui/StatsCard';

export default function Profile() {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [uploading, setUploading] = useState(false);

  const queryClient = useQueryClient();

  useEffect(() => {
    const loadUser = async () => {
      const currentUser = await base44.auth.me();
      setUser(currentUser);
      
      if (currentUser) {
        const members = await base44.entities.Member.filter({ email: currentUser.email });
        if (members.length > 0) {
          setMember(members[0]);
        }
      }
    };
    loadUser();
  }, []);

  const { data: transactions = [] } = useQuery({
    queryKey: ['transactions'],
    queryFn: () => base44.entities.Transaction.list('-created_date')
  });

  const { data: reimbursements = [] } = useQuery({
    queryKey: ['reimbursements'],
    queryFn: () => base44.entities.ReimbursementRequest.list('-created_date')
  });

  // Filter transactions for this member
  const myTransactions = member 
    ? transactions.filter(t => t.member_id === member.id || t.created_by === user?.email)
    : transactions.filter(t => t.created_by === user?.email);

  const myReimbursements = reimbursements.filter(r => r.created_by === user?.email);

  // Calculate stats
  const totalCotisations = myTransactions
    .filter(t => t.type === 'entree' && t.category === 'Cotisation' && t.status === 'approved')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalEntrees = myTransactions
    .filter(t => t.type === 'entree' && t.status === 'approved')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const totalSorties = myTransactions
    .filter(t => t.type === 'sortie' && t.status === 'approved')
    .reduce((sum, t) => sum + (t.amount || 0), 0);

  const handlePhotoUpload = async (e) => {
    const file = e.target.files[0];
    if (!file || !member) return;

    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    await base44.entities.Member.update(member.id, { photo_url: file_url });
    setMember({ ...member, photo_url: file_url });
    setUploading(false);
  };

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Mon Profil"
        subtitle="Gérez vos informations personnelles"
      />

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Profile Card */}
        <Card className="lg:col-span-1">
          <CardContent className="p-6">
            <div className="text-center">
              <div className="relative inline-block mb-4">
                <Avatar className="w-32 h-32">
                  <AvatarImage src={member?.photo_url} />
                  <AvatarFallback className="text-3xl bg-blue-100 text-blue-600">
                    {user?.full_name?.split(' ').map(n => n.charAt(0)).join('').slice(0, 2) || 'U'}
                  </AvatarFallback>
                </Avatar>
                {member && (
                  <label className="absolute bottom-0 right-0 p-2 bg-blue-600 rounded-full cursor-pointer hover:bg-blue-700 transition-colors">
                    <Camera className="w-4 h-4 text-white" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={handlePhotoUpload}
                      disabled={uploading}
                    />
                  </label>
                )}
              </div>
              
              <h2 className="text-xl font-bold text-gray-900">
                {user?.full_name || 'Utilisateur'}
              </h2>
              <p className="text-gray-500">{user?.email}</p>
              
              <Badge className="mt-2" variant={user?.role === 'admin' ? 'default' : 'secondary'}>
                {user?.role === 'admin' ? 'Administrateur' : 'Membre'}
              </Badge>

              {member && (
                <div className="mt-6 space-y-3 text-left">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <User className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs text-gray-500">Identifiant</p>
                      <p className="font-medium">{member.identifier}</p>
                    </div>
                  </div>

                  {member.filiere && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <GraduationCap className="w-4 h-4 text-purple-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Filière & Niveau</p>
                        <p className="font-medium">{member.filiere} - {member.niveau || 'N/A'}</p>
                      </div>
                    </div>
                  )}

                  {member.phone && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="p-2 bg-green-100 rounded-lg">
                        <Phone className="w-4 h-4 text-green-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Téléphone</p>
                        <p className="font-medium">{member.phone}</p>
                      </div>
                    </div>
                  )}

                  {member.date_of_birth && (
                    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                      <div className="p-2 bg-orange-100 rounded-lg">
                        <Calendar className="w-4 h-4 text-orange-600" />
                      </div>
                      <div>
                        <p className="text-xs text-gray-500">Date de naissance</p>
                        <p className="font-medium">
                          {format(new Date(member.date_of_birth), 'dd MMMM yyyy', { locale: fr })}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {!member && (
                <div className="mt-6 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
                  <p className="text-sm text-yellow-800">
                    Votre profil membre n'est pas encore configuré. Contactez un administrateur pour être ajouté.
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Stats & Activity */}
        <div className="lg:col-span-2 space-y-6">
          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard
              title="Mes cotisations"
              value={`${totalCotisations.toLocaleString('fr-FR')} FCFA`}
              icon={Wallet}
              color="green"
            />
            <StatsCard
              title="Total entrées"
              value={`${totalEntrees.toLocaleString('fr-FR')} FCFA`}
              icon={ArrowUpRight}
              color="blue"
            />
            <StatsCard
              title="Total sorties"
              value={`${totalSorties.toLocaleString('fr-FR')} FCFA`}
              icon={ArrowDownRight}
              color="red"
            />
          </div>

          {/* Activity Tabs */}
          <Card>
            <Tabs defaultValue="transactions">
              <CardHeader className="pb-0">
                <TabsList>
                  <TabsTrigger value="transactions">Mes transactions</TabsTrigger>
                  <TabsTrigger value="reimbursements">Mes remboursements</TabsTrigger>
                </TabsList>
              </CardHeader>
              
              <CardContent className="pt-4">
                <TabsContent value="transactions" className="mt-0">
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {myTransactions.slice(0, 10).map((transaction) => (
                      <div 
                        key={transaction.id} 
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                      >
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
                            <p className="font-medium text-gray-900">
                              {transaction.label || transaction.category}
                            </p>
                            <p className="text-sm text-gray-500">
                              {transaction.date && format(new Date(transaction.date), 'dd MMM yyyy', { locale: fr })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${
                            transaction.type === 'entree' ? 'text-green-600' : 'text-red-600'
                          }`}>
                            {transaction.type === 'entree' ? '+' : '-'}
                            {transaction.amount?.toLocaleString('fr-FR')} FCFA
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
                    
                    {myTransactions.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <FileText className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Aucune transaction</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="reimbursements" className="mt-0">
                  <div className="space-y-3 max-h-[400px] overflow-y-auto">
                    {myReimbursements.map((request) => (
                      <div 
                        key={request.id} 
                        className="flex items-center justify-between p-3 bg-gray-50 rounded-xl"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-xl bg-orange-100 flex items-center justify-center">
                            <Wallet className="w-5 h-5 text-orange-600" />
                          </div>
                          <div>
                            <p className="font-medium text-gray-900">
                              {request.reason}
                            </p>
                            <p className="text-sm text-gray-500">
                              {request.created_date && format(new Date(request.created_date), 'dd MMM yyyy', { locale: fr })}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-gray-900">
                            {request.amount?.toLocaleString('fr-FR')} FCFA
                          </p>
                          <Badge variant={
                            request.status === 'approved' ? 'default' :
                            request.status === 'pending' ? 'secondary' : 'destructive'
                          } className="text-xs">
                            {request.status === 'approved' ? 'Approuvé' :
                             request.status === 'pending' ? 'En attente' : 'Rejeté'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                    
                    {myReimbursements.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <Wallet className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                        <p>Aucune demande de remboursement</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              </CardContent>
            </Tabs>
          </Card>
        </div>
      </div>
    </div>
  );
}