import { auth, db } from '../firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Phone, Briefcase, LogOut, ArrowLeft, Star, Shield, Bell, Settings } from 'lucide-react';
import { UserProfile } from '../types';
import { useNavigate } from 'react-router-dom';

export default function Profile({ profile }: { profile: UserProfile }) {
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await auth.signOut();
      navigate('/login');
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <div className="bg-blue-900 text-white p-6 pt-12 rounded-b-[40px] shadow-xl relative">
        <button onClick={() => navigate('/')} className="absolute top-12 left-6 p-2 hover:bg-blue-800 rounded-xl transition-colors">
          <ArrowLeft className="w-6 h-6" />
        </button>
        
        <div className="flex flex-col items-center mt-4">
          <div className="w-24 h-24 bg-yellow-400 rounded-[32px] flex items-center justify-center text-blue-900 border-4 border-white shadow-lg mb-4">
            <User className="w-12 h-12" />
          </div>
          <h1 className="text-2xl font-bold">{profile.name}</h1>
          <p className="text-blue-200 text-sm">{profile.phone}</p>
          
          <div className="flex gap-4 mt-6">
            <div className="bg-blue-800/50 px-6 py-2 rounded-2xl flex items-center gap-2">
              <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
              <span className="font-bold">{profile.rating?.toFixed(1) || '5.0'}</span>
            </div>
            <div className="bg-blue-800/50 px-6 py-2 rounded-2xl capitalize font-bold">
              {profile.role === 'client' ? 'Cliente' : profile.serviceType}
            </div>
          </div>
        </div>
      </div>

      <div className="p-6 space-y-4">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <button className="w-full p-5 flex items-center gap-4 hover:bg-gray-50 transition-colors border-b border-gray-50">
            <div className="p-3 bg-blue-50 rounded-xl text-blue-900">
              <User className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-700 flex-1 text-left">Dados Pessoais</span>
            <Settings className="w-5 h-5 text-gray-300" />
          </button>
          <button className="w-full p-5 flex items-center gap-4 hover:bg-gray-50 transition-colors border-b border-gray-50">
            <div className="p-3 bg-yellow-50 rounded-xl text-yellow-600">
              <Bell className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-700 flex-1 text-left">Notificações</span>
            <Settings className="w-5 h-5 text-gray-300" />
          </button>
          <button className="w-full p-5 flex items-center gap-4 hover:bg-gray-50 transition-colors">
            <div className="p-3 bg-green-50 rounded-xl text-green-600">
              <Shield className="w-5 h-5" />
            </div>
            <span className="font-bold text-gray-700 flex-1 text-left">Segurança</span>
            <Settings className="w-5 h-5 text-gray-300" />
          </button>
        </div>

        <button
          onClick={handleLogout}
          className="w-full p-5 bg-white rounded-3xl shadow-sm border border-red-100 flex items-center gap-4 text-red-600 hover:bg-red-50 transition-colors"
        >
          <div className="p-3 bg-red-50 rounded-xl">
            <LogOut className="w-5 h-5" />
          </div>
          <span className="font-bold flex-1 text-left">Sair da Conta</span>
        </button>

        <div className="text-center pt-8">
          <p className="text-gray-400 text-xs">Liga Já v1.0.0</p>
          <p className="text-gray-300 text-[10px] mt-1 uppercase tracking-widest font-bold">Feito com ❤️ em Angola</p>
        </div>
      </div>
    </div>
  );
}
