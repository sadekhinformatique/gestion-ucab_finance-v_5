import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";
import { Upload, X } from "lucide-react";

const ENTRY_CATEGORIES = ["Cotisation", "Don", "Sponsoring", "Vente Billets", "Vente Tee-shirts", "Autre"];
const EXIT_CATEGORIES = ["Transport", "Nourriture", "Fournitures", "Communication", "Événements", "Aides sociales", "Autre"];

export default function TransactionForm({ open, onClose, onSuccess, transaction, members }) {
  const [formData, setFormData] = useState({
    type: "entree",
    category: "",
    amount: "",
    date: new Date().toISOString().split('T')[0],
    label: "",
    receipt_number: "",
    member_id: "",
    member_name: "",
    member_matricule: "",
    function: "",
    responsible: "",
    cashier_signature: "",
    notes: ""
  });
  const [loading, setLoading] = useState(false);
  const [receiptFile, setReceiptFile] = useState(null);

  useEffect(() => {
    if (transaction) {
      setFormData({
        type: transaction.type || "entree",
        category: transaction.category || "",
        amount: transaction.amount || "",
        date: transaction.date || new Date().toISOString().split('T')[0],
        label: transaction.label || "",
        receipt_number: transaction.receipt_number || "",
        member_id: transaction.member_id || "",
        member_name: transaction.member_name || "",
        member_matricule: transaction.member_matricule || "",
        function: transaction.function || "",
        responsible: transaction.responsible || "",
        cashier_signature: transaction.cashier_signature || "",
        notes: transaction.notes || ""
      });
    } else {
      setFormData({
        type: "entree",
        category: "",
        amount: "",
        date: new Date().toISOString().split('T')[0],
        label: "",
        receipt_number: "",
        member_id: "",
        member_name: "",
        member_matricule: "",
        function: "",
        responsible: "",
        cashier_signature: "",
        notes: ""
      });
    }
  }, [transaction, open]);

  const handleMemberSelect = (memberId) => {
    const member = members?.find(m => m.id === memberId);
    if (member) {
      setFormData(prev => ({
        ...prev,
        member_id: memberId,
        member_name: `${member.first_name} ${member.last_name}`,
        member_matricule: member.identifier || ""
      }));
    }
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      setReceiptFile(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    let receipt_url = transaction?.receipt_url || "";
    
    if (receiptFile) {
      const { file_url } = await base44.integrations.Core.UploadFile({ file: receiptFile });
      receipt_url = file_url;
    }

    const data = {
      ...formData,
      amount: parseFloat(formData.amount),
      receipt_url,
      status: "pending"
    };

    if (transaction) {
      await base44.entities.Transaction.update(transaction.id, data);
    } else {
      await base44.entities.Transaction.create(data);
    }

    setLoading(false);
    onSuccess();
    onClose();
  };

  const categories = formData.type === "entree" ? ENTRY_CATEGORIES : EXIT_CATEGORIES;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {transaction ? "Modifier la transaction" : "Nouvelle transaction"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Type de transaction</Label>
              <Select value={formData.type} onValueChange={(v) => setFormData(prev => ({ ...prev, type: v, category: "" }))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="entree">Entrée d'argent</SelectItem>
                  <SelectItem value="sortie">Sortie d'argent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Catégorie</Label>
              <Select value={formData.category} onValueChange={(v) => setFormData(prev => ({ ...prev, category: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Montant (FCFA)</Label>
              <Input
                type="number"
                value={formData.amount}
                onChange={(e) => setFormData(prev => ({ ...prev, amount: e.target.value }))}
                placeholder="0"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Date</Label>
              <Input
                type="date"
                value={formData.date}
                onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                required
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Libellé du versement</Label>
              <Input
                value={formData.label}
                onChange={(e) => setFormData(prev => ({ ...prev, label: e.target.value }))}
                placeholder="Description de la transaction"
              />
            </div>

            <div className="space-y-2">
              <Label>Membre concerné</Label>
              <Select value={formData.member_id} onValueChange={handleMemberSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner un membre..." />
                </SelectTrigger>
                <SelectContent>
                  {members?.map(member => (
                    <SelectItem key={member.id} value={member.id}>
                      {member.first_name} {member.last_name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Numéro de reçu</Label>
              <Input
                value={formData.receipt_number}
                onChange={(e) => setFormData(prev => ({ ...prev, receipt_number: e.target.value }))}
                placeholder="REC-001"
              />
            </div>

            <div className="space-y-2">
              <Label>Fonction</Label>
              <Input
                value={formData.function}
                onChange={(e) => setFormData(prev => ({ ...prev, function: e.target.value }))}
                placeholder="Ex: Trésorier"
              />
            </div>

            <div className="space-y-2">
              <Label>Responsable de la fonction</Label>
              <Input
                value={formData.responsible}
                onChange={(e) => setFormData(prev => ({ ...prev, responsible: e.target.value }))}
                placeholder="Nom du responsable"
              />
            </div>

            <div className="space-y-2">
              <Label>Signature de la caisse</Label>
              <Input
                value={formData.cashier_signature}
                onChange={(e) => setFormData(prev => ({ ...prev, cashier_signature: e.target.value }))}
                placeholder="Signature"
              />
            </div>

            <div className="space-y-2">
              <Label>Justificatif / Reçu</Label>
              <div className="flex items-center gap-2">
                <Input
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                  id="receipt-upload"
                />
                <label
                  htmlFor="receipt-upload"
                  className="flex items-center gap-2 px-4 py-2 border border-dashed rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <Upload className="w-4 h-4" />
                  {receiptFile ? receiptFile.name : "Télécharger"}
                </label>
                {receiptFile && (
                  <Button type="button" variant="ghost" size="icon" onClick={() => setReceiptFile(null)}>
                    <X className="w-4 h-4" />
                  </Button>
                )}
              </div>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label>Notes</Label>
              <Textarea
                value={formData.notes}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Notes additionnelles..."
                rows={3}
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              {loading ? "Enregistrement..." : transaction ? "Modifier" : "Enregistrer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}