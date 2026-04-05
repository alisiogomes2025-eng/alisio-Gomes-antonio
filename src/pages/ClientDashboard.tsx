import { useState, useEffect } from 'react';
import { db } from '../firebase';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore';
import { motion, AnimatePresence } from 'framer-motion';
import { MapPin, Search, Star, Clock, ChevronRight, Zap, Droplets, Bike, Wrench, Paintbrush, Bell } from 'lucide-react';
import { UserProfile, SERVICE_TYPES, ServiceRequest } from '../types';
import { useNavigate } from 'react-router-dom';

const ICONS: Record<string, any> = {
  Zap, Droplets, Bike, Wrench, Paintbrush
};

export default function ClientDashboard({ profile }: { profile: UserProfile }) {
  const [selectedService, setSelectedService] = useState<string | null>(null);
  const [activeRequests, setActiveRequests] = useState<ServiceRequest[]>([]);
  const [nearbyProviders, setNearbyProviders] = useState<UserProfile[]>([]);
  const navigate = useNavigate();

  useEffect(() => {
    // Listen for active requests
    const q = query(
      collection(db, 'serviceRequests'),
      where('clientId', '==', profile.uid),
      where('status', 'in', ['pending', 'accepted'])
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const requests = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ServiceRequest));
      setActiveRequests(requests);
    });
    return () => unsubscribe();
  }, [profile.uid]);

  useEffect(() => {
    // Listen for online providers
    const q = query(
      collection(db, 'users'),
      where('role', '==', 'provider'),
      where('isOnline', '==', true)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const providers = snapshot.docs.map(doc => doc.data() as UserProfile);
      setNearbyProviders(providers);
    });
    return () => unsubscribe();
  }, []);

  const handleRequestService = async (serviceId: string) => {
    try {
      const docRef = await addDoc(collection(db, 'serviceRequests'), {
        clientId: profile.uid,
        serviceType: serviceId,
        status: 'pending',
        location: { latitude: -8.8390, longitude: 13.2894 }, // Mock Luanda location
        createdAt: new Date().toISOString(),
      });
      navigate(`/request/${docRef.id}`);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="pb-24">
      {/* Header */}
      <div className="bg-blue-900 text-white p-6 pt-12 rounded-b-[40px] shadow-xl">
        <div className="flex justify-between items-center mb-6">
          <div>
            <p className="text-blue-200 text-sm">Olá, {profile.name.split(' ')[0]}</p>
            <h1 className="text-2xl font-bold">O que você precisa hoje?</h1>
          </div>
          <button className="p-3 bg-blue-800 rounded-2xl relative">
            <Bell className="w-6 h-6" />
            <span className="absolute top-2 right-2 w-3 h-3 bg-yellow-400 border-2 border-blue-800 rounded-full"></span>
          </button>
        </div>

        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-blue-300 w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar por serviço..."
            className="w-full pl-12 pr-4 py-4 bg-blue-800 border-none rounded-2xl text-white placeholder-blue-300 focus:ring-2 focus:ring-yellow-400 outline-none transition-all"
          />
        </div>
      </div>

      <div className="p-6 space-y-8">
        {/* Active Requests */}
        <AnimatePresence>
          {activeRequests.length > 0 && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="space-y-4"
            >
              <h2 className="text-lg font-bold text-gray-800">Pedido em andamento</h2>
              {activeRequests.map((req) => (
                <button
                  key={req.id}
                  onClick={() => navigate(`/request/${req.id}`)}
                  className="w-full p-4 bg-yellow-400 rounded-2xl flex items-center gap-4 shadow-lg"
                >
                  <div className="p-3 bg-blue-900 rounded-xl text-yellow-400">
                    <Clock className="w-6 h-6" />
                  </div>
                  <div className="text-left flex-1">
                    <h3 className="font-bold text-blue-900 capitalize">{req.serviceType}</h3>
                    <p className="text-blue-800 text-sm">
                      {req.status === 'pending' ? 'Buscando profissional...' : 'Profissional a caminho'}
                    </p>
                  </div>
                  <ChevronRight className="text-blue-900" />
                </button>
              ))}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Categories */}
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-bold text-gray-800">Categorias</h2>
            <button className="text-blue-900 font-bold text-sm">Ver todas</button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {SERVICE_TYPES.map((type) => {
              const Icon = ICONS[type.icon] || Wrench;
              return (
                <button
                  key={type.id}
                  onClick={() => handleRequestService(type.id)}
                  className="flex flex-col items-center gap-2"
                >
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-md flex items-center justify-center text-blue-900 hover:bg-blue-50 transition-colors">
                    <Icon className="w-8 h-8" />
                  </div>
                  <span className="text-xs font-bold text-gray-600">{type.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="space-y-4">
          <h2 className="text-lg font-bold text-gray-800">Profissionais Próximos</h2>
          <div className="relative h-64 bg-blue-100 rounded-[32px] overflow-hidden shadow-inner border-4 border-white">
            {/* Mock Map Background */}
            <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#1e3a8a_1px,transparent_1px)] [background-size:20px_20px]"></div>
            
            {/* Mock User Location */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <div className="relative">
                <div className="absolute -inset-4 bg-blue-400/30 rounded-full animate-ping"></div>
                <div className="w-6 h-6 bg-blue-900 rounded-full border-4 border-white shadow-lg"></div>
              </div>
            </div>

            {/* Mock Providers */}
            {nearbyProviders.map((p, i) => (
              <motion.div
                key={p.uid}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="absolute"
                style={{
                  top: `${30 + (i * 20) % 40}%`,
                  left: `${20 + (i * 30) % 60}%`
                }}
              >
                <div className="p-2 bg-yellow-400 rounded-xl shadow-lg border-2 border-white">
                  <Bike className="w-4 h-4 text-blue-900" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Nav */}
      <BottomNav active="home" />
    </div>
  );
}

function BottomNav({ active }: { active: string }) {
  const navigate = useNavigate();
  return (
    <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-100 px-6 py-4 flex justify-between items-center shadow-[0_-10px_30px_rgba(0,0,0,0.05)]">
      <button onClick={() => navigate('/')} className={`flex flex-col items-center gap-1 ${active === 'home' ? 'text-blue-900' : 'text-gray-400'}`}>
        <Zap className="w-6 h-6" />
        <span className="text-[10px] font-bold">Início</span>
      </button>
      <button onClick={() => navigate('/history')} className={`flex flex-col items-center gap-1 ${active === 'history' ? 'text-blue-900' : 'text-gray-400'}`}>
        <Clock className="w-6 h-6" />
        <span className="text-[10px] font-bold">Pedidos</span>
      </button>
      <button onClick={() => navigate('/profile')} className={`flex flex-col items-center gap-1 ${active === 'profile' ? 'text-blue-900' : 'text-gray-400'}`}>
        <Star className="w-6 h-6" />
        <span className="text-[10px] font-bold">Perfil</span>
      </button>
    </div>
  );
}
