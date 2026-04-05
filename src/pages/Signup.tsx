import { useState } from 'react';
import { auth, db } from '../firebase';
import { doc, setDoc } from 'firebase/firestore';
import { motion } from 'framer-motion';
import { User, Phone, Briefcase, MapPin, ChevronRight, ChevronLeft } from 'lucide-react';
import { UserRole, SERVICE_TYPES } from '../types';
import { useNavigate } from 'react-router-dom';

export default function Signup() {
  const [step, setStep] = useState(1);
  const [role, setRole] = useState<UserRole>('client');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [serviceType, setServiceType] = useState(SERVICE_TYPES[0].id);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSignup = async () => {
    if (!auth.currentUser) return;
    setLoading(true);
    try {
      await setDoc(doc(db, 'users', auth.currentUser.uid), {
        uid: auth.currentUser.uid,
        name: name || auth.currentUser.displayName || '',
        phone,
        role,
        serviceType: role === 'provider' ? serviceType : null,
        isOnline: role === 'provider' ? false : null,
        createdAt: new Date().toISOString(),
        rating: 5,
        ratingCount: 0,
      });
      navigate('/');
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col p-6">
      <div className="max-w-md mx-auto w-full flex-1 flex flex-col">
        <div className="mb-8 mt-4">
          <div className="flex justify-between items-center mb-4">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-2 flex-1 mx-1 rounded-full ${
                  s <= step ? 'bg-blue-900' : 'bg-gray-200'
                }`}
              />
            ))}
          </div>
          <h1 className="text-2xl font-bold text-blue-900">
            {step === 1 && 'Quem é você?'}
            {step === 2 && 'Seus dados'}
            {step === 3 && 'Finalizar perfil'}
          </h1>
        </div>

        <div className="flex-1">
          {step === 1 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-4"
            >
              <button
                onClick={() => { setRole('client'); setStep(2); }}
                className={`w-full p-6 rounded-2xl border-2 flex items-center gap-4 transition-all ${
                  role === 'client' ? 'border-blue-900 bg-blue-50' : 'border-gray-200 bg-white'
                }`}
              >
                <div className="p-3 bg-blue-900 rounded-xl text-white">
                  <User className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-lg">Sou Cliente</h3>
                  <p className="text-gray-500 text-sm">Procuro por serviços rápidos</p>
                </div>
                <ChevronRight className="ml-auto text-gray-400" />
              </button>

              <button
                onClick={() => { setRole('provider'); setStep(2); }}
                className={`w-full p-6 rounded-2xl border-2 flex items-center gap-4 transition-all ${
                  role === 'provider' ? 'border-blue-900 bg-blue-50' : 'border-gray-200 bg-white'
                }`}
              >
                <div className="p-3 bg-yellow-400 rounded-xl text-blue-900">
                  <Briefcase className="w-6 h-6" />
                </div>
                <div className="text-left">
                  <h3 className="font-bold text-lg">Sou Prestador</h3>
                  <p className="text-gray-500 text-sm">Quero oferecer meus serviços</p>
                </div>
                <ChevronRight className="ml-auto text-gray-400" />
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nome Completo</label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-xl focus:border-blue-900 outline-none transition-all"
                    placeholder="Ex: João Silva"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Telefone</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full pl-12 pr-4 py-4 bg-white border-2 border-gray-200 rounded-xl focus:border-blue-900 outline-none transition-all"
                    placeholder="Ex: 923 000 000"
                  />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setStep(1)}
                  className="flex-1 py-4 rounded-xl border-2 border-gray-200 font-bold text-gray-600"
                >
                  Voltar
                </button>
                <button
                  onClick={() => setStep(3)}
                  disabled={!name || !phone}
                  className="flex-[2] py-4 rounded-xl bg-blue-900 text-white font-bold disabled:opacity-50"
                >
                  Continuar
                </button>
              </div>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="space-y-6"
            >
              {role === 'provider' ? (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-4">Qual serviço você oferece?</label>
                  <div className="grid grid-cols-2 gap-4">
                    {SERVICE_TYPES.map((type) => (
                      <button
                        key={type.id}
                        onClick={() => setServiceType(type.id)}
                        className={`p-4 rounded-2xl border-2 flex flex-col items-center gap-2 transition-all ${
                          serviceType === type.id ? 'border-blue-900 bg-blue-50' : 'border-gray-200 bg-white'
                        }`}
                      >
                        <div className={`p-3 rounded-xl ${serviceType === type.id ? 'bg-blue-900 text-white' : 'bg-gray-100 text-gray-500'}`}>
                          {/* Dynamic icon rendering would go here */}
                          <Briefcase className="w-6 h-6" />
                        </div>
                        <span className="font-bold text-sm">{type.name}</span>
                      </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="text-center py-12">
                  <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <MapPin className="w-12 h-12 text-green-600" />
                  </div>
                  <h2 className="text-xl font-bold text-gray-800">Tudo pronto!</h2>
                  <p className="text-gray-500 mt-2">Agora você pode encontrar os melhores profissionais da sua região.</p>
                </div>
              )}

              <div className="flex gap-4 pt-4">
                <button
                  onClick={() => setStep(2)}
                  className="flex-1 py-4 rounded-xl border-2 border-gray-200 font-bold text-gray-600"
                >
                  Voltar
                </button>
                <button
                  onClick={handleSignup}
                  disabled={loading}
                  className="flex-[2] py-4 rounded-xl bg-yellow-400 text-blue-900 font-bold shadow-lg disabled:opacity-50"
                >
                  {loading ? 'Criando...' : 'Finalizar'}
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </div>
    </div>
  );
}
