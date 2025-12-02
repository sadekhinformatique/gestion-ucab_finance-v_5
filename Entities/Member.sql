{
  "name": "Member",
  "type": "object",
  "properties": {
    "first_name": {
      "type": "string",
      "description": "Pr\u00e9nom du membre"
    },
    "last_name": {
      "type": "string",
      "description": "Nom du membre"
    },
    "date_of_birth": {
      "type": "string",
      "format": "date",
      "description": "Date de naissance"
    },
    "gender": {
      "type": "string",
      "enum": [
        "Masculin",
        "F\u00e9minin"
      ],
      "description": "Sexe"
    },
    "filiere": {
      "type": "string",
      "enum": [
        "Ann\u00e9e Pr\u00e9paratoire",
        "Informatique",
        "Gestion",
        "Commerce",
        "Droit",
        "M\u00e9decine",
        "Sciences",
        "Lettres",
        "\u00c9conomie",
        "Ing\u00e9nierie",
        "Autre"
      ],
      "description": "Fili\u00e8re d'\u00e9tudes"
    },
    "niveau": {
      "type": "string",
      "enum": [
        "Pr\u00e9paratoire",
        "L1",
        "L2",
        "L3",
        "M1",
        "M2",
        "Doctorat"
      ],
      "description": "Niveau d'\u00e9tudes"
    },
    "dossier_number": {
      "type": "string",
      "description": "Num\u00e9ro de dossier"
    },
    "ine": {
      "type": "string",
      "description": "INE"
    },
    "identifier": {
      "type": "string",
      "description": "Identifiant unique (A pour gar\u00e7on, B pour fille)"
    },
    "email": {
      "type": "string",
      "description": "Email du membre"
    },
    "phone": {
      "type": "string",
      "description": "T\u00e9l\u00e9phone"
    },
    "photo_url": {
      "type": "string",
      "description": "URL de la photo de profil"
    },
    "user_id": {
      "type": "string",
      "description": "ID de l'utilisateur li\u00e9"
    },
    "status": {
      "type": "string",
      "enum": [
        "active",
        "inactive"
      ],
      "default": "active",
      "description": "Statut du membre"
    }
  },
  "required": [
    "first_name",
    "last_name",
    "gender"
  ],
  "rls": {
    "create": {
      "created_by": "{{user.email}}"
    }
  }
}