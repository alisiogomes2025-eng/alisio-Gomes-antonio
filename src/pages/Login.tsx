import { useState } from 'react';
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase';
import { motion } from 'framer-motion';
import { LogIn, Phone } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Login() {
  const [error, setError] = useState('');

  const handleGoogleLogin = async () => {
    try {
      const provider = new GoogleAuthProvider();
      await signInWithPopup(auth, provider);
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-blue-900 p-6">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md bg-white rounded-3xl shadow-2xl overflow-hidden"
      >
        <div className="bg-yellow-400 p-8 text-center">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="inline-block p-4 bg-blue-900 rounded-2xl mb-4"
          >
            <Phone className="w-12 h-12 text-yellow-400" />
          </motion.div>
          <h1 className="text-3xl font-bold text-blue-900">Liga Já</h1>
          <p className="text-blue-800 mt-2">Conectando você ao serviço que precisa</p>
        </div>

        <div className="p-8">
          {error && (
            <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          <button
            onClick={handleGoogleLogin}
            className="w-full flex items-center justify-center gap-3 bg-white border-2 border-gray-200 py-4 rounded-xl font-semibold hover:bg-gray-50 transition-colors mb-4"
          >
            <img src="https://www.google.com/favicon.ico" className="w-5 h-5" alt="Google" />
            Entrar com Google
          </button>

          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-200"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500 uppercase tracking-wider">Ou</span>
            </div>
          </div>

          <Link
            to="/signup"
            className="w-full flex items-center justify-center gap-3 bg-blue-900 text-white py-4 rounded-xl font-semibold hover:bg-blue-800 transition-colors shadow-lg"
          >
            <LogIn className="w-5 h-5" />
            Criar Nova Conta
          </Link>
        </div>
      </motion.div>
      
      <p className="mt-8 text-blue-200 text-sm">
        Ao entrar, você concorda com nossos Termos e Privacidade.
      </p>
    </div>
  );
}
