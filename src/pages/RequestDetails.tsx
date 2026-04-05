import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db, auth } from '../firebase';
import { doc, onSnapshot, updateDoc, collection, addDoc, query, orderBy, getDoc } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Phone, MessageCircle, Star, X, Check, ArrowLeft, Send, User } from 'lucide-react';
import { ServiceRequest, ChatMessage, UserProfile } from '../types';
import { formatCurrency, formatDate } from '../lib/utils';

export default function RequestDetails() {
  const { id } = useParams<{ id: string }>();
  const [request, setRequest] = useState<ServiceRequest | null>(null);
  const [otherUser, setOtherUser] = useState<UserProfile | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [showChat, setShowChat] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!id) return;

    const unsubscribeReq = onSnapshot(doc(db, 'serviceRequests', id), async (snapshot) => {
      if (snapshot.exists()) {
        const reqData = { id: snapshot.id, ...snapshot.data() } as ServiceRequest;
        setRequest(reqData);

        // Fetch other user profile
        const otherId = auth.currentUser?.uid === reqData.clientId ? reqData.providerId : reqData.clientId;
        if (otherId) {
          const userDoc = await getDoc(doc(db, 'users', otherId));
          if (userDoc.exists()) {
            setOtherUser(userDoc.data() as UserProfile);
          }
        }
      }
    });

    const q = query(
      collection(db, 'serviceRequests', id, 'messages'),
      orderBy('createdAt', 'asc')
    );
    const unsubscribeMessages = onSnapshot(q, (snapshot) => {
      const msgs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ChatMessage));
      setMessages(msgs);
    });

    return () => {
      unsubscribeReq();
      unsubscribeMessages();
    };
  }, [id]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, showChat]);

  const handleSendMessage = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!newMessage.trim() || !id || !auth.currentUser) return;

    try {
      await addDoc(collection(db, 'serviceRequests', id, 'messages'), {
        requestId: id,
        senderId: auth.currentUser.uid,
        text: newMessage,
        createdAt: new Date().toISOString(),
      });
      setNewMessage('');
    } catch (err) {
      console.error(err);
    }
  };

  const updateStatus = async (status: string) => {
    if (!id) return;
    try {
      await updateDoc(doc(db, 'serviceRequests', id), {
        status,
        ...(status === 'completed' ? { completedAt: new Date().toISOString() } : {})
      });
      if (status === 'completed' || status === 'cancelled') {
        navigate('/');
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (!request) return null;

  const isProvider = auth.currentUser?.uid === request.providerId;

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-blue-900 text-white p-6 pt-12 flex items-center gap-4">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-blue-800 rounded-xl transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold capitalize">{request.serviceType}</h1>
        <div className="ml-auto">
          <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
            request.status === 'pending' ? 'bg-yellow-400 text-blue-900' :
            request.status === 'accepted' ? 'bg-green-500 text-white' :
            'bg-gray-500 text-white'
          }`}>
            {request.status}
          </span>
        </div>
      </div>

      <div className="flex-1 p-6 space-y-6 overflow-y-auto">
        {/* Map Placeholder */}
        <div className="h-48 bg-blue-100 rounded-3xl overflow-hidden relative shadow-inner border-2 border-white">
          <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#1e3a8a_1px,transparent_1px)] [background-size:20px_20px]"></div>
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
            <div className="relative">
              <div className="absolute -inset-4 bg-blue-400/30 rounded-full animate-ping"></div>
              <MapPin className="w-8 h-8 text-blue-900" />
            </div>
          </div>
        </div>

        {/* User Info */}
        {otherUser && (
          <div className="bg-white p-6 rounded-3xl shadow-md border border-gray-100">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-900">
                <User className="w-8 h-8" />
              </div>
              <div className="flex-1">
                <h3 className="font-bold text-lg text-gray-800">{otherUser.name}</h3>
                <div className="flex items-center gap-1 text-yellow-500">
                  <Star className="w-4 h-4 fill-yellow-500" />
                  <span className="text-sm font-bold">{otherUser.rating?.toFixed(1)}</span>
                  <span className="text-gray-400 text-xs font-normal">({otherUser.ratingCount} avaliações)</span>
                </div>
              </div>
              <div className="flex gap-2">
                <a href={`tel:${otherUser.phone}`} className="p-3 bg-green-100 text-green-600 rounded-xl hover:bg-green-200 transition-colors">
                  <Phone className="w-6 h-6" />
                </a>
                <button
                  onClick={() => setShowChat(true)}
                  className="p-3 bg-blue-100 text-blue-600 rounded-xl hover:bg-blue-200 transition-colors relative"
                >
                  <MessageCircle className="w-6 h-6" />
                  {messages.length > 0 && (
                    <span className="absolute top-2 right-2 w-3 h-3 bg-red-500 border-2 border-white rounded-full"></span>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Details */}
        <div className="bg-white p-6 rounded-3xl shadow-md border border-gray-100 space-y-4">
          <div className="flex justify-between items-center pb-4 border-b border-gray-50">
            <span className="text-gray-500">Preço Estimado</span>
            <span className="font-bold text-lg text-green-600">{request.price ? formatCurrency(request.price) : 'A calcular...'}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-500">Solicitado em</span>
            <span className="text-gray-800 font-medium">{formatDate(request.createdAt)}</span>
          </div>
        </div>

        {/* Actions */}
        <div className="space-y-3">
          {request.status === 'accepted' && (
            <button
              onClick={() => updateStatus('completed')}
              className="w-full py-4 bg-blue-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 shadow-lg"
            >
              <Check className="w-6 h-6" />
              Finalizar Serviço
            </button>
          )}
          {request.status !== 'completed' && request.status !== 'cancelled' && (
            <button
              onClick={() => updateStatus('cancelled')}
              className="w-full py-4 bg-red-50 text-red-600 rounded-2xl font-bold flex items-center justify-center gap-2"
            >
              <X className="w-6 h-6" />
              Cancelar Pedido
            </button>
          )}
        </div>
      </div>

      {/* Chat Overlay */}
      <AnimatePresence>
        {showChat && (
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            className="fixed inset-0 bg-white z-50 flex flex-col"
          >
            <div className="bg-blue-900 text-white p-6 pt-12 flex items-center gap-4">
              <button onClick={() => setShowChat(false)} className="p-2">
                <ArrowLeft className="w-6 h-6" />
              </button>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-800 rounded-full flex items-center justify-center">
                  <User className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold">{otherUser?.name}</h3>
                  <p className="text-xs text-blue-300">Online</p>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.map((msg) => {
                const isMe = msg.senderId === auth.currentUser?.uid;
                return (
                  <div key={msg.id} className={`flex ${isMe ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[80%] p-4 rounded-2xl ${
                      isMe ? 'bg-blue-900 text-white rounded-tr-none' : 'bg-gray-100 text-gray-800 rounded-tl-none'
                    }`}>
                      <p className="text-sm">{msg.text}</p>
                      <p className={`text-[10px] mt-1 ${isMe ? 'text-blue-300' : 'text-gray-400'}`}>
                        {new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                  </div>
                );
              })}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} className="p-6 border-t border-gray-100 flex gap-3">
              <input
                type="text"
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
                placeholder="Escreva sua mensagem..."
                className="flex-1 bg-gray-100 border-none rounded-xl px-4 py-3 focus:ring-2 focus:ring-blue-900 outline-none"
              />
              <button
                type="submit"
                className="p-4 bg-blue-900 text-white rounded-xl shadow-lg active:scale-95 transition-transform"
              >
                <Send className="w-5 h-5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
