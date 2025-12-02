{
  "name": "Transaction",
  "type": "object",
  "properties": {
    "type": {
      "type": "string",
      "enum": [
        "entree",
        "sortie"
      ],
      "description": "Type de transaction"
    },
    "category": {
      "type": "string",
      "description": "Cat\u00e9gorie de la transaction"
    },
    "amount": {
      "type": "number",
      "description": "Montant"
    },
    "currency": {
      "type": "string",
      "default": "FCFA",
      "description": "Devise"
    },
    "date": {
      "type": "string",
      "format": "date",
      "description": "Date de la transaction"
    },
    "label": {
      "type": "string",
      "description": "Libell\u00e9 du versement"
    },
    "receipt_number": {
      "type": "string",
      "description": "Num\u00e9ro de re\u00e7u"
    },
    "receipt_url": {
      "type": "string",
      "description": "URL du re\u00e7u/justificatif"
    },
    "member_id": {
      "type": "string",
      "description": "ID du membre concern\u00e9"
    },
    "member_name": {
      "type": "string",
      "description": "Nom du membre"
    },
    "member_matricule": {
      "type": "string",
      "description": "Matricule du membre"
    },
    "function": {
      "type": "string",
      "description": "Fonction"
    },
    "responsible": {
      "type": "string",
      "description": "Responsable de la fonction"
    },
    "cashier_signature": {
      "type": "string",
      "description": "Signature de la caisse"
    },
    "status": {
      "type": "string",
      "enum": [
        "pending",
        "approved",
        "rejected"
      ],
      "default": "pending",
      "description": "Statut de la transaction"
    },
    "approved_by": {
      "type": "string",
      "description": "Approuv\u00e9 par"
    },
    "approved_date": {
      "type": "string",
      "format": "date-time",
      "description": "Date d'approbation"
    },
    "notes": {
      "type": "string",
      "description": "Notes additionnelles"
    }
  },
  "required": [
    "type",
    "category",
    "amount",
    "date"
  ],
  "rls": {
    "create": {
      "created_by": "{{user.email}}"
    },
    "read": {
      "created_by": "{{user.email}}"
    },
    "update": {
      "created_by": "{{user.email}}"
    },
    "delete": {
      "created_by": "{{user.email}}"
    },
    "write": {
      "created_by": "{{user.email}}"
    }
  }
}