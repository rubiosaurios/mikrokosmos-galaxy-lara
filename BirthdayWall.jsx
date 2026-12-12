import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import { Send, Sparkles, Trash2, Cake } from 'lucide-react';

export default function BirthdayWall({ recipient, currentUserId }) {
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [sending, setSending] = useState(false);

  useEffect(() => {
    if (recipient?.id) fetchMessages();
  }, [recipient?.id]);

  const fetchMessages = async () => {
    const { data } = await supabase
      .from('birthday_messages')
      .select(
        `
        id,
        message,
        created_at,
        sender_id,
        sender:profiles!birthday_messages_sender_id_fkey (
          username,
          avatar_url,
          bias
        )
      `
      )
      .eq('recipient_id', recipient.id)
      .order('created_at', { ascending: false });

    if (data) setMessages(data);
  };

  const handleSend = async (e) => {
    e.preventDefault();
    if (!newMessage.trim()) return;
    setSending(true);

    const { error } = await supabase.from('birthday_messages').insert({
      recipient_id: recipient.id,
      sender_id: currentUserId,
      message: newMessage.trim(),
    });

    if (!error) {
      setNewMessage('');
      fetchMessages();
    }
    setSending(false);
  };

  const handleDelete = async (msgId) => {
    await supabase.from('birthday_messages').delete().eq('id', msgId);
    fetchMessages();
  };

  return (
    <div className="bg-[#180c2e]/80 border border-purple-700/40 rounded-3xl p-6 space-y-5">
      <div className="flex items-center gap-3 border-b border-purple-800/40 pb-4">
        <Cake className="w-6 h-6 text-fuchsia-400" />
        <div>
          <h3 className="text-lg font-bold text-white">
            Felicitaciones para {recipient.username || 'ARMY'}
          </h3>
          <p className="text-xs text-purple-300">
            Deja un deseo púrpura en su constelación ✨
          </p>
        </div>
      </div>

      <form onSubmit={handleSend} className="flex gap-2">
        <input
          type="text"
          value={newMessage}
          onChange={(e) => setNewMessage(e.target.value)}
          placeholder="Escribe tu mensaje de cumpleaños... Borahae 💜"
          className="flex-1 bg-[#0f0620] border border-purple-700/50 rounded-2xl px-4 py-2.5 text-sm text-white placeholder-purple-400/60 focus:outline-none focus:border-fuchsia-400"
        />
        <button
          type="submit"
          disabled={sending || !newMessage.trim()}
          className="bg-gradient-to-r from-purple-600 to-fuchsia-600 hover:from-purple-500 hover:to-fuchsia-500 disabled:opacity-50 text-white px-4 py-2.5 rounded-2xl font-medium text-sm flex items-center gap-1.5 transition"
        >
          <Send className="w-4 h-4" />
          <span>Enviar</span>
        </button>
      </form>

      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {messages.length === 0 ? (
          <p className="text-center text-purple-400/70 text-sm py-6">
            Aún no hay mensajes. ¡Sé el primero en felicitar!
          </p>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              className="bg-[#110722]/90 border border-purple-800/40 rounded-2xl p-3.5 flex items-start justify-between gap-3"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-fuchsia-300">
                    {msg.sender?.username || 'Miembro ARMY'}
                  </span>
                  {msg.sender?.bias && (
                    <span className="text-[11px] bg-purple-900/60 text-purple-200 px-2 py-0.5 rounded-full">
                      Bias: {msg.sender.bias}
                    </span>
                  )}
                </div>
                <p className="text-sm text-purple-100 leading-relaxed">
                  {msg.message}
                </p>
              </div>

              {(msg.sender_id === currentUserId ||
                recipient.id === currentUserId) && (
                <button
                  onClick={() => handleDelete(msg.id)}
                  title="Eliminar mensaje"
                  className="text-purple-400/60 hover:text-red-400 transition p-1"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
