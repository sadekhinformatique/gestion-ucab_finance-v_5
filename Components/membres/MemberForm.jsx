import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";

const FILIERES = [
  "Année Préparatoire",
  "Informatique",
  "Gestion",
  "Commerce",
  "Droit",
  "Médecine",
  "Sciences",
  "Lettres",
  "Économie",
  "Ingénierie",
  "Autre"
];

const NIVEAUX = ["Préparatoire", "L1", "L2", "L3", "M1", "M2", "Doctorat"];

export default function MemberForm({ open, onClose, onSuccess, member }) {
  const [formData, setFormData] = useState({
    first_name: "",
    last_name: "",
    date_of_birth: "",
    gender: "",
    filiere: "",
    niveau: "",
    dossier_number: "",
    ine: "",
    email: "",
    phone: ""
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (member) {
      setFormData({
        first_name: member.first_name || "",
        last_name: member.last_name || "",
        date_of_birth: member.date_of_birth || "",
        gender: member.gender || "",
        filiere: member.filiere || "",
        niveau: member.niveau || "",
        dossier_number: member.dossier_number || "",
        ine: member.ine || "",
        email: member.email || "",
        phone: member.phone || ""
      });
    } else {
      setFormData({
        first_name: "",
        last_name: "",
        date_of_birth: "",
        gender: "",
        filiere: "",
        niveau: "",
        dossier_number: "",
        ine: "",
        email: "",
        phone: ""
      });
    }
  }, [member, open]);

  const generateIdentifier = (gender, dossierNumber) => {
    const prefix = gender === "Masculin" ? "A" : "B";
    const number = dossierNumber || String(Date.now()).slice(-11).padStart(11, '0');
    return `${prefix}${number}`;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const identifier = generateIdentifier(formData.gender, formData.dossier_number);
    
    const data = {
      ...formData,
      identifier,
      status: "active"
    };

    if (member) {
      await base44.entities.Member.update(member.id, data);
    } else {
      await base44.entities.Member.create(data);
    }

    setLoading(false);
    onSuccess();
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {member ? "Modifier le membre" : "Nouveau membre"}
          </DialogTitle>
        </DialogHeader>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Prénom *</Label>
              <Input
                value={formData.first_name}
                onChange={(e) => setFormData(prev => ({ ...prev, first_name: e.target.value }))}
                placeholder="Prénom"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Nom *</Label>
              <Input
                value={formData.last_name}
                onChange={(e) => setFormData(prev => ({ ...prev, last_name: e.target.value }))}
                placeholder="Nom"
                required
              />
            </div>

            <div className="space-y-2">
              <Label>Date de naissance</Label>
              <Input
                type="date"
                value={formData.date_of_birth}
                onChange={(e) => setFormData(prev => ({ ...prev, date_of_birth: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label>Sexe *</Label>
              <Select value={formData.gender} onValueChange={(v) => setFormData(prev => ({ ...prev, gender: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Masculin">Masculin</SelectItem>
                  <SelectItem value="Féminin">Féminin</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Filière</Label>
              <Select value={formData.filiere} onValueChange={(v) => setFormData(prev => ({ ...prev, filiere: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  {FILIERES.map(f => (
                    <SelectItem key={f} value={f}>{f}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Niveau</Label>
              <Select value={formData.niveau} onValueChange={(v) => setFormData(prev => ({ ...prev, niveau: v }))}>
                <SelectTrigger>
                  <SelectValue placeholder="Sélectionner..." />
                </SelectTrigger>
                <SelectContent>
                  {NIVEAUX.map(n => (
                    <SelectItem key={n} value={n}>{n}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>N° Dossier</Label>
              <Input
                value={formData.dossier_number}
                onChange={(e) => setFormData(prev => ({ ...prev, dossier_number: e.target.value }))}
                placeholder="00000000000"
              />
            </div>

            <div className="space-y-2">
              <Label>INE</Label>
              <Input
                value={formData.ine}
                onChange={(e) => setFormData(prev => ({ ...prev, ine: e.target.value }))}
                placeholder="INE"
              />
            </div>

            <div className="space-y-2">
              <Label>Email</Label>
              <Input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                placeholder="email@example.com"
              />
            </div>

            <div className="space-y-2">
              <Label>Téléphone</Label>
              <Input
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                placeholder="+221 XX XXX XX XX"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t">
            <Button type="button" variant="outline" onClick={onClose}>
              Annuler
            </Button>
            <Button type="submit" disabled={loading} className="bg-blue-600 hover:bg-blue-700">
              {loading ? "Enregistrement..." : member ? "Modifier" : "Enregistrer"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}