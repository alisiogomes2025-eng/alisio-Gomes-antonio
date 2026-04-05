import { db } from '../firebase';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, ChevronRight, Zap, Droplets, Bike, Wrench, Paintbrush, ArrowLeft } from 'lucide-react';
import { ServiceRequest, UserProfile, SERVICE_TYPES } from '../types';
import { useNavigate } from 'react-router-dom';
import { formatCurrency, formatDate } from '../lib/utils';

export default function History({ profile }: { profile: UserProfile }) {
  const [history, setHistory] = useState<ServiceRequest[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    const field = profile.role === 'client' ? 'clientId' : 'providerId';
    const q = query(
      collection(db, 'serviceRequests'),
      where(field, '==', profile.uid),
      orderBy('createdAt', 'desc')
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const items = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceRequest));
      setHistory(items);
    });
    return () => unsubscribe();
  }, [profile.uid, profile.role]);

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-blue-900 text-white p-6 pt-12 flex items-center gap-4">
        <button onClick={() => navigate('/')} className="p-2 hover:bg-blue-800 rounded-xl transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        <h1 className="text-xl font-bold">Histórico de Pedidos</h1>
      </div>

      <div className="p-6 space-y-4">
        {history.length === 0 ? (
          <div className="text-center py-20">
            <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500">Nenhum pedido encontrado</p>
          </div>
        ) : (
          history.map((req) => (
            <button
              key={req.id}
              onClick={() => navigate(`/request/${req.id}`)}
              className="w-full bg-white p-5 rounded-3xl shadow-sm border border-gray-100 flex items-center gap-4 hover:shadow-md transition-shadow"
            >
              <div className="p-3 bg-blue-50 rounded-2xl text-blue-900">
                <Clock className="w-6 h-6" />
              </div>
              <div className="text-left flex-1">
                <div className="flex justify-between items-start mb-1">
                  <h3 className="font-bold text-gray-800 capitalize">{req.serviceType}</h3>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase ${
                    req.status === 'completed' ? 'bg-green-100 text-green-600' :
                    req.status === 'cancelled' ? 'bg-red-100 text-red-600' :
                    'bg-blue-100 text-blue-600'
                  }`}>
                    {req.status}
                  </span>
                </div>
                <p className="text-xs text-gray-400">{formatDate(req.createdAt)}</p>
                {req.price && (
                  <p className="text-sm font-bold text-green-600 mt-1">{formatCurrency(req.price)}</p>
                )}
              </div>
              <ChevronRight className="text-gray-300" />
            </button>
          ))
        )}
      </div>
    </div>
  );
}
