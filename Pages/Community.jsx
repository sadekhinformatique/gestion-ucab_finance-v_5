import React, { useState, useEffect, useRef } from 'react';
import { base44 } from '@/api/base44Client';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  Send,
  MoreVertical,
  Edit,
  Trash2,
  MessageSquare,
  Users
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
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

export default function Community() {
  const [user, setUser] = useState(null);
  const [member, setMember] = useState(null);
  const [newMessage, setNewMessage] = useState('');
  const [editingMessage, setEditingMessage] = useState(null);
  const [deleteId, setDeleteId] = useState(null);
  const messagesEndRef = useRef(null);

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

  const { data: messages = [], isLoading } = useQuery({
    queryKey: ['communityMessages'],
    queryFn: () => base44.entities.CommunityMessage.list('-created_date', 100),
    refetchInterval: 5000 // Refresh every 5 seconds
  });

  const { data: members = [] } = useQuery({
    queryKey: ['members'],
    queryFn: () => base44.entities.Member.list()
  });

  const createMutation = useMutation({
    mutationFn: (data) => base44.entities.CommunityMessage.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communityMessages'] });
      setNewMessage('');
    }
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => base44.entities.CommunityMessage.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['communityMessages'] });
      setEditingMessage(null);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => base44.entities.CommunityMessage.delete(id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['communityMessages'] })
  });

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    const authorName = member 
      ? `${member.first_name} ${member.last_name}`
      : user?.full_name || 'Anonyme';

    await createMutation.mutateAsync({
      content: newMessage.trim(),
      author_name: authorName,
      author_filiere: member?.filiere || '',
      author_niveau: member?.niveau || '',
      author_photo: member?.photo_url || ''
    });
  };

  const handleUpdateMessage = async () => {
    if (!editingMessage || !editingMessage.content.trim()) return;
    
    await updateMutation.mutateAsync({
      id: editingMessage.id,
      data: { content: editingMessage.content }
    });
  };

  const handleDelete = async () => {
    if (deleteId) {
      await deleteMutation.mutateAsync(deleteId);
      setDeleteId(null);
    }
  };

  const canModify = (message) => {
    return message.created_by === user?.email || isAdmin;
  };

  // Sort messages oldest first for display
  const sortedMessages = [...messages].reverse();

  return (
    <div className="space-y-6">
      <PageHeader 
        title="Communauté"
        subtitle="Échangez avec les membres de l'association"
      />

      {/* Online Members */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4 overflow-x-auto pb-2">
            <div className="flex items-center gap-2 text-sm text-gray-500 whitespace-nowrap">
              <Users className="w-4 h-4" />
              <span>Membres ({members.length})</span>
            </div>
            <div className="flex -space-x-2">
              {members.slice(0, 10).map((m) => (
                <Avatar key={m.id} className="w-8 h-8 border-2 border-white">
                  <AvatarImage src={m.photo_url} />
                  <AvatarFallback className="text-xs bg-blue-100 text-blue-600">
                    {m.first_name?.charAt(0)}{m.last_name?.charAt(0)}
                  </AvatarFallback>
                </Avatar>
              ))}
              {members.length > 10 && (
                <div className="w-8 h-8 rounded-full bg-gray-200 border-2 border-white flex items-center justify-center">
                  <span className="text-xs text-gray-600">+{members.length - 10}</span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Messages */}
      <Card className="h-[calc(100vh-400px)] min-h-[400px] flex flex-col">
        <CardHeader className="border-b py-4">
          <CardTitle className="text-lg flex items-center gap-2">
            <MessageSquare className="w-5 h-5" />
            Discussion générale
          </CardTitle>
        </CardHeader>
        
        <CardContent className="flex-1 overflow-y-auto p-4 space-y-4">
          {sortedMessages.map((message) => {
            const isOwn = message.created_by === user?.email;
            
            return (
              <div
                key={message.id}
                className={`flex gap-3 ${isOwn ? 'flex-row-reverse' : ''}`}
              >
                <Avatar className="w-10 h-10 flex-shrink-0">
                  <AvatarImage src={message.author_photo} />
                  <AvatarFallback className="bg-blue-100 text-blue-600">
                    {message.author_name?.split(' ').map(n => n.charAt(0)).join('').slice(0, 2)}
                  </AvatarFallback>
                </Avatar>
                
                <div className={`max-w-[70%] ${isOwn ? 'items-end' : 'items-start'}`}>
                  <div className={`flex items-center gap-2 mb-1 ${isOwn ? 'flex-row-reverse' : ''}`}>
                    <span className="font-medium text-sm text-gray-900">
                      {message.author_name}
                    </span>
                    {message.author_filiere && (
                      <Badge variant="secondary" className="text-xs">
                        {message.author_filiere} {message.author_niveau && `- ${message.author_niveau}`}
                      </Badge>
                    )}
                    
                    {canModify(message) && (
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-6 w-6">
                            <MoreVertical className="w-3 h-3" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align={isOwn ? 'end' : 'start'}>
                          {message.created_by === user?.email && (
                            <DropdownMenuItem onClick={() => setEditingMessage(message)}>
                              <Edit className="w-4 h-4 mr-2" />
                              Modifier
                            </DropdownMenuItem>
                          )}
                          <DropdownMenuItem 
                            onClick={() => setDeleteId(message.id)}
                            className="text-red-600"
                          >
                            <Trash2 className="w-4 h-4 mr-2" />
                            Supprimer
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    )}
                  </div>
                  
                  <div className={`rounded-2xl px-4 py-2.5 ${
                    isOwn 
                      ? 'bg-blue-600 text-white rounded-br-md' 
                      : 'bg-gray-100 text-gray-900 rounded-bl-md'
                  }`}>
                    {editingMessage?.id === message.id ? (
                      <div className="space-y-2">
                        <Textarea
                          value={editingMessage.content}
                          onChange={(e) => setEditingMessage({ ...editingMessage, content: e.target.value })}
                          className="bg-white text-gray-900 min-h-[60px]"
                        />
                        <div className="flex gap-2">
                          <Button size="sm" onClick={handleUpdateMessage}>
                            Enregistrer
                          </Button>
                          <Button size="sm" variant="ghost" onClick={() => setEditingMessage(null)}>
                            Annuler
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <p className="whitespace-pre-wrap">{message.content}</p>
                    )}
                  </div>
                  
                  <p className={`text-xs text-gray-400 mt-1 ${isOwn ? 'text-right' : ''}`}>
                    {message.created_date && format(new Date(message.created_date), 'dd MMM à HH:mm', { locale: fr })}
                  </p>
                </div>
              </div>
            );
          })}
          
          {messages.length === 0 && !isLoading && (
            <div className="text-center py-12 text-gray-500">
              <MessageSquare className="w-12 h-12 mx-auto mb-4 text-gray-300" />
              <p>Aucun message pour le moment</p>
              <p className="text-sm">Soyez le premier à écrire !</p>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </CardContent>

        {/* Message Input */}
        <div className="p-4 border-t bg-gray-50">
          <form onSubmit={handleSendMessage} className="flex gap-3">
            <Textarea
              value={newMessage}
              onChange={(e) => setNewMessage(e.target.value)}
              placeholder="Écrivez votre message..."
              className="flex-1 min-h-[44px] max-h-32 resize-none"
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSendMessage(e);
                }
              }}
            />
            <Button 
              type="submit" 
              disabled={!newMessage.trim() || createMutation.isPending}
              className="bg-blue-600 hover:bg-blue-700"
            >
              <Send className="w-4 h-4" />
            </Button>
          </form>
        </div>
      </Card>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteId} onOpenChange={() => setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Supprimer ce message ?</AlertDialogTitle>
            <AlertDialogDescription>
              Cette action est irréversible. Le message sera définitivement supprimé.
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