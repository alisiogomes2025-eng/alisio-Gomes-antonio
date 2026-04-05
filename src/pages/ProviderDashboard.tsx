import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, doc, updateDoc, orderBy } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Star, Clock, ChevronRight, DollarSign, Power, Check, X, MessageCircle, Zap } from 'lucide-react';
import { UserProfile, ServiceRequest } from '../types';
import { useNavigate } from 'react-router-dom';
import { formatCurrency } from '../lib/utils';

export default function ProviderDashboard({ profile }: { profile: UserProfile }) {
  const [isOnline, setIsOnline] = useState(profile.isOnline || false);
  const [requests, setRequests] = useState<ServiceRequest[]>([]);
  const [activeRequest, setActiveRequest] = useState<ServiceRequest | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isOnline) {
      setRequests([]);
      return;
    }

    // Listen for pending requests of the same service type
    const q = query(
      collection(db, 'serviceRequests'),
      where('serviceType', '==', profile.serviceType),
      where('status', '==', 'pending'),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqs = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceRequest));
      setRequests(reqs);
    });
    return () => unsubscribe();
  }, [isOnline, profile.serviceType]);

  useEffect(() => {
    // Listen for active request assigned to this provider
    const q = query(
      collection(db, 'serviceRequests'),
      where('providerId', '==', profile.uid),
      where('status', '==', 'accepted')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (!snapshot.empty) {
        setActiveRequest({ id: snapshot.docs[0].id, ...snapshot.docs[0].data() } as ServiceRequest);
      } else {
        setActiveRequest(null);
      }
    });
    return () => unsubscribe();
  }, [profile.uid]);

  const toggleOnline = async () => {
    const newStatus = !isOnline;
    setIsOnline(newStatus);
    try {
      await updateDoc(doc(db, 'users', profile.uid), {
        isOnline: newStatus
      });
    } catch (err) {
      console.error(err);
    }
  };

  const handleAccept = async (requestId: string) => {
    try {
      await updateDoc(doc(db, 'serviceRequests', requestId), {
        providerId: profile.uid,
        status: 'accepted',
        acceptedAt: new Date().toISOString(),
        price: 5000 + Math.floor(Math.random() * 5000) // Mock price
      });
      navigate(`/request/${requestId}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-blue-900 text-white p-6 pt-12 rounded-b-[40px] shadow-xl">
        <div className="flex justify-between items-center mb-8">
          <div>
            <p className="text-blue-200 text-sm">Painel do Profissional</p>
            <h1 className="text-2xl font-bold">{profile.name.split(' ')[0]}</h1>
          </div>
          <button
            onClick={toggleOnline}
            className={`flex items-center gap-2 px-4 py-2 rounded-full font-bold transition-all ${
              isOnline ? 'bg-green-500 text-white shadow-[0_0_15px_rgba(34,197,94,0.5)]' : 'bg-gray-700 text-gray-300'
            }`}
          >
            <Power className="w-4 h-4" />
            {isOnline ? 'Online' : 'Offline'}
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="bg-blue-800/50 p-4 rounded-2xl">
            <p className="text-blue-300 text-xs uppercase font-bold tracking-wider mb-1">Ganhos Hoje</p>
            <p className="text-xl font-bold">{formatCurrency(12500)}</p>
          </div>
          <div className="bg-blue-800/50 p-4 rounded-2xl">
            <p className="text-blue-300 text-xs uppercase font-bold tracking-wider mb-1">Avaliação</p>
            <div className="flex items-center gap-1">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <p className="text-xl font-bold">{profile.rating?.toFixed(1) || '5.0'}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Active Request */}
        {activeRequest && (
          <div className="space-y-4">
            <h2 className="text-lg font-bold text-gray-800">Serviço em andamento</h2>
            <button
              onClick={() => navigate(`/request/${activeRequest.id}`)}
              className="w-full p-6 bg-yellow-400 rounded-3xl shadow-lg flex items-center gap-4"
            >
              <div className="p-4 bg-blue-900 rounded-2xl text-yellow-400">
                <MapPin className="w-8 h-8" />
              </div>
              <div className="text-left flex-1">
                <h3 className="font-bold text-blue-900 text-lg">Ir para o cliente</h3>
                <p className="text-blue-800">Clique para ver detalhes e chat</p>
              </div>
              <ChevronRight className="text-blue-900" />
            </button>
          </div>
        )}

        {/* Incoming Requests */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">Pedidos Próximos</h2>
            <span className="bg-blue-100 text-blue-900 text-xs font-bold px-2 py-1 rounded-full">
              {requests.length} novos
            </span>
          </div>

          {!isOnline ? (
            <div className="text-center py-12 bg-white rounded-3xl border-2 border-dashed border-gray-200">
              <Power className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500 font-medium">Fique online para receber pedidos</p>
            </div>
          ) : requests.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Clock className="w-8 h-8 text-blue-300 animate-pulse" />
              </div>
              <p className="text-gray-500">Aguardando novos pedidos...</p>
            </div>
          ) : (
            <div className="space-y-4">
              <AnimatePresence>
                {requests.map((req) => (
                  <motion.div
                    key={req.id}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.9 }}
                    className="bg-white p-5 rounded-3xl shadow-md border border-gray-100"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center text-blue-900">
                          <MapPin className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-gray-800">Cliente Próximo</h3>
                          <p className="text-gray-500 text-xs">A 2.5 km de você</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-gray-400">Preço Est.</p>
                        <p className="font-bold text-green-600">{formatCurrency(7500)}</p>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        onClick={() => handleAccept(req.id)}
                        className="flex-1 bg-blue-900 text-white py-3 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg active:scale-95 transition-transform"
                      >
                        <Check className="w-5 h-5" />
                        Aceitar
                      </button>
                      <button className="p-3 bg-gray-100 text-gray-400 rounded-xl">
                        <X className="w-6 h-6" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </div>

      {/* Bottom Nav */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-between items-center shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
        <button onClick={() => navigate('/')} className="flex flex-col items-center gap-1 text-blue-900">
          <Zap className="w-6 h-6" />
          <span className="text-[10px] font-bold">Início</span>
        </button>
        <button onClick={() => navigate('/history')} className="flex flex-col items-center gap-1 text-gray-400">
          <Clock className="w-6 h-6" />
          <span className="text-[10px] font-bold">Histórico</span>
        </button>
        <button onClick={() => navigate('/profile')} className="flex flex-col items-center gap-1 text-gray-400">
          <Star className="w-6 h-6" />
          <span className="text-[10px] font-bold">Perfil</span>
        </button>
      </div>
    </div>
  );
}
