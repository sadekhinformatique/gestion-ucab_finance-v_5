import React, { useState, useEffect } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Plus,
  Search,
  Check,
  X,
  Eye,
  Trash2,
  Upload,
  Wallet,
  FileText
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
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
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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

export default function Reimbursements() {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [viewingRequest, setViewingRequest] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');
  
  const [formData, setFormData] = useState({
    amount: '',
    reason: '',
    notes: ''
  });
  const [receiptFile, setReceiptFile] = useState(null);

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

  const isAdmin = user?.role === 'admin';

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['reimbursements'],
    queryFn: () => base44.entities.ReimbursementRequest.list('-created_date')
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.ReimbursementRequest.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reimbursements'] });
      setShowForm(false);
      setFormData({ amount: '', reason: '', notes: '' });
      setReceiptFile(null);
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.ReimbursementRequest.update(id, data),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reimbursements'] })
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.ReimbursementRequest.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['reimbursements'] })
  });

  const filteredRequests = requests.filter(r => {
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesSearch = 
      (r.reason?.toLowerCase() || '').includes(search.toLowerCase()) ||
      (r.member_name?.toLowerCase() || '').includes(search.toLowerCase());
    
    // Non-admin users see only their own requests
    if (!isAdmin) {
      return r.created_by === user?.email && matchesStatus && matchesSearch;
    }
    
    return matchesStatus && matchesSearch;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    let receipt_url = '';
    if (receiptFile) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: receiptFile });
      receipt_url = file_url;
    }

    await createMutation.mutateAsync({
      member_id: member?.id || '',
      member_name: member ? `${member.first_name} ${member.last_name}` : user?.full_name || '',
      amount: parseFloat(formData.amount),
      reason: formData.reason,
      receipt_url,
      notes: formData.notes,
      status: 'pending'
    });
  };

  const handleApprove = (id, status) => {
    updateMutation.mutate({
      id,
      data: {
        status,
        processed_by: user?.email,
        processed_date: new Date().toISOString()
      }
    });
  };

  const handleDelete = async () => {
    if (deleteId) {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  // Stats
  const pendingCount = requests.filter(r => r.status === 'pending').length;
  const approvedTotal = requests
    .filter(r => r.status === 'approved')
    .reduce((sum, r) => sum + (r.amount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Demandes de remboursement"
        subtitle="Gérez les demandes de remboursement des membres"
        action={() => setShowForm(true)}
        actionLabel="Nouvelle demande"
      />

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="p-4">
          <p className="text-sm text-gray-500">Total demandes</p>
          <p className="text-2xl font-bold text-gray-900">{requests.length}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500">En attente</p>
          <p className="text-2xl font-bold text-orange-600">{pendingCount}</p>
        </Card>
        <Card className="p-4">
          <p className="text-sm text-gray-500">Total approuvé</p>
          <p className="text-2xl font-bold text-green-600">{approvedTotal.toLocaleString('fr-FR')} FCFA</p>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <Input
                placeholder="Rechercher..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-40">
                <SelectValue placeholder="Statut" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Tous</SelectItem>
                <SelectItem value="pending">En attente</SelectItem>
                <SelectItem value="approved">Approuvé</SelectItem>
                <SelectItem value="rejected">Rejeté</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Requests Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50">
                  <TableHead>Date</TableHead>
                  <TableHead>Membre</TableHead>
                  <TableHead>Motif</TableHead>
                  <TableHead>Montant</TableHead>
                  <TableHead>Statut</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRequests.map((request) => (
                  <TableRow key={request.id} className="hover:bg-gray-50">
                    <TableCell className="font-medium">
                      {request.created_date && format(new Date(request.created_date), 'dd/MM/yyyy', { locale: fr })}
                    </TableCell>
                    <TableCell>{request.member_name || '-'}</TableCell>
                    <TableCell className="max-w-[200px] truncate">
                      {request.reason}
                    </TableCell>
                    <TableCell className="font-semibold">
                      {request.amount?.toLocaleString('fr-FR')} FCFA
                    </TableCell>
                    <TableCell>
                      <Badge variant={
                        request.status === 'approved' ? 'default' :
                        request.status === 'pending' ? 'secondary' : 'destructive'
                      } className={
                        request.status === 'approved' ? 'bg-green-100 text-green-700' :
                        request.status === 'pending' ? 'bg-orange-100 text-orange-700' : ''
                      }>
                        {request.status === 'approved' ? 'Approuvé' :
                         request.status === 'pending' ? 'En attente' : 'Rejeté'}
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center justify-end gap-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setViewingRequest(request)}
                          className="h-8 w-8"
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        
                        {isAdmin && request.status === 'pending' && (
                          <>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleApprove(request.id, 'approved')}
                              className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <Check className="w-4 h-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleApprove(request.id, 'rejected')}
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <X className="w-4 h-4" />
                            </Button>
                          </>
                        )}
                        
                        {(isAdmin || request.created_by === user?.email) && request.status === 'pending' && (
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => setDeleteId(request.id)}
                            className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                
                {filteredRequests.length === 0 && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-12 text-gray-500">
                      <Wallet className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                      <p>Aucune demande de remboursement</p>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* New Request Form Modal */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Nouvelle demande de remboursement</DialogTitle>
          </DialogHeader>
          
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label>Montant (FCFA) *</Label>
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                placeholder="0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Motif *</Label>
              <Textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                placeholder="Décrivez le motif de votre demande..."
                rows={3}
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Justificatif</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={(e) => setReceiptFile(e.target.files[0])}
                  className="hidden"
                  id="receipt-upload"
                />
                <label
                  htmlFor="receipt-upload"
                  className="flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors w-full justify-center"
                >
                  <Upload className="w-4 h-4" />
                  {receiptFile ? receiptFile.name : "Télécharger un justificatif"}
                </label>
              </div>
            </div>

            <div className="space-y-2">
              <Label>Notes additionnelles</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Notes..."
                rows={2}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Annuler
              </Button>
              <Button type="submit" disabled={createMutation.isPending} className="bg-blue-600 hover:bg-blue-700">
                {createMutation.isPending ? "Envoi..." : "Soumettre"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* View Request Modal */}
      <Dialog open={!!viewingRequest} onOpenChange={() => setViewingRequest(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Détails de la demande</DialogTitle>
          </DialogHeader>
          {viewingRequest && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Membre</p>
                  <p className="font-medium">{viewingRequest.member_name || '-'}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date</p>
                  <p className="font-medium">
                    {viewingRequest.created_date && format(new Date(viewingRequest.created_date), 'dd/MM/yyyy')}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Montant</p>
                  <p className="font-semibold text-lg">{viewingRequest.amount?.toLocaleString('fr-FR')} FCFA</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Statut</p>
                  <Badge variant={
                    viewingRequest.status === 'approved' ? 'default' :
                    viewingRequest.status === 'pending' ? 'secondary' : 'destructive'
                  }>
                    {viewingRequest.status === 'approved' ? 'Approuvé' :
                     viewingRequest.status === 'pending' ? 'En attente' : 'Rejeté'}
                  </Badge>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500">Motif</p>
                <p className="text-gray-900">{viewingRequest.reason}</p>
              </div>

              {viewingRequest.notes && (
                <div>
                  <p className="text-sm text-gray-500">Notes</p>
                  <p className="text-gray-700">{viewingRequest.notes}</p>
                </div>
              )}

              {viewingRequest.receipt_url && (
                <div>
                  <p className="text-sm text-gray-500 mb-2">Justificatif</p>
                  <a 
                    href={viewingRequest.receipt_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 transition-colors"
                  >
                    <FileText className="w-4 h-4" />
                    Voir le justificatif
                  </a>
                </div>
              )}

              {viewingRequest.processed_by && (
                <div className="pt-4 border-t">
                  <p className="text-sm text-gray-500">Traité par</p>
                  <p className="font-medium">{viewingRequest.processed_by}</p>
                  {viewingRequest.processed_date && (
                    <p className="text-sm text-gray-500">
                      Le {format(new Date(viewingRequest.processed_date), 'dd/MM/yyyy à HH:mm')}
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer cette demande ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. La demande sera définitivement supprimée.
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