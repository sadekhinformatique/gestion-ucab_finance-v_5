{
  "name": "CommunityMessage",
  "type": "object",
  "properties": {
    "content": {
      "type": "string",
      "description": "Contenu du message"
    },
    "author_name": {
      "type": "string",
      "description": "Nom de l'auteur"
    },
    "author_filiere": {
      "type": "string",
      "description": "Fili\u00e8re de l'auteur"
    },
    "author_niveau": {
      "type": "string",
      "description": "Niveau de l'auteur"
    },
    "author_photo": {
      "type": "string",
      "description": "Photo de l'auteur"
    }
  },
  "required": [
    "content",
    "author_name"
  ]
}