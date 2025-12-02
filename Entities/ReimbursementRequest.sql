{
  "name": "ReimbursementRequest",
  "type": "object",
  "properties": {
    "member_id": {
      "type": "string",
      "description": "ID du membre demandeur"
    },
    "member_name": {
      "type": "string",
      "description": "Nom du membre"
    },
    "amount": {
      "type": "number",
      "description": "Montant demand\u00e9"
    },
    "reason": {
      "type": "string",
      "description": "Motif de la demande"
    },
    "receipt_url": {
      "type": "string",
      "description": "Justificatif"
    },
    "status": {
      "type": "string",
      "enum": [
        "pending",
        "approved",
        "rejected"
      ],
      "default": "pending",
      "description": "Statut"
    },
    "processed_by": {
      "type": "string",
      "description": "Trait\u00e9 par"
    },
    "processed_date": {
      "type": "string",
      "format": "date-time",
      "description": "Date de traitement"
    },
    "notes": {
      "type": "string",
      "description": "Notes"
    }
  },
  "required": [
    "member_id",
    "amount",
    "reason"
  ]
}