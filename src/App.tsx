import { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, onSnapshot, getDoc } from 'firebase/firestore';
import { auth, db } from './firebase';
import { UserProfile } from './types';
import { motion, AnimatePresence } from 'framer-motion';

// Pages (to be implemented)
import Login from './pages/Login';
import Signup from './pages/Signup';
import ClientDashboard from './pages/ClientDashboard';
import ProviderDashboard from './pages/ProviderDashboard';
import RequestDetails from './pages/RequestDetails';
import Profile from './pages/Profile';
import History from './pages/History';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribeAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Listen to profile changes
        const unsubscribeProfile = onSnapshot(doc(db, 'users', firebaseUser.uid), (doc) => {
          if (doc.exists()) {
            setProfile(doc.data() as UserProfile);
          } else {
            setProfile(null);
          }
          setLoading(false);
        });
        return () => unsubscribeProfile();
      } else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => unsubscribeAuth();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-blue-900">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-yellow-400 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 text-gray-900 font-sans">
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
            <Route path="/signup" element={!user ? <Signup /> : <Navigate to="/" />} />
            
            <Route
              path="/"
              element={
                user ? (
                  profile ? (
                    profile.role === 'client' ? <ClientDashboard profile={profile} /> : <ProviderDashboard profile={profile} />
                  ) : (
                    <Signup /> // If user exists but no profile, force profile creation
                  )
                ) : (
                  <Navigate to="/login" />
                )
              }
            />
            
            <Route path="/request/:id" element={user ? <RequestDetails /> : <Navigate to="/login" />} />
            <Route path="/profile" element={user ? <Profile profile={profile} /> : <Navigate to="/login" />} />
            <Route path="/history" element={user ? <History profile={profile} /> : <Navigate to="/login" />} />
          </Routes>
        </AnimatePresence>
      </div>
    </Router>
  );
}
