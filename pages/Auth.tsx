
import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import { useToast } from '../context/ToastContext';
import { useAuth } from '../context/AuthContext';
import { Button } from '../components/ui/Button';
import { Mail, Lock, User, ArrowRight, Loader2, ShieldAlert } from 'lucide-react';

export const Auth: React.FC = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const { addToast } = useToast();
  const { loginAsGuest } = useAuth();

  const handleAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      addToast('Veuillez remplir tous les champs', 'error');
      return;
    }
    
    setIsLoading(true);

    try {
      if (isSignUp) {
        // Sign Up
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              username: username || email.split('@')[0]
            }
          }
        });
        if (error) throw error;
        addToast('Inscription réussie ! Vérifiez vos emails.', 'success');
      } else {
        // Sign In
        const { error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;
        addToast('Connexion réussie', 'success');
      }
    } catch (error: any) {
      console.error(error);
      if (error.message === 'Failed to fetch') {
        addToast("Erreur de connexion au serveur. Vérifiez votre configuration Supabase ou utilisez le Mode Invité.", 'error');
      } else {
        addToast(error.message || 'Une erreur est survenue', 'error');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-950 flex flex-col items-center justify-center p-6 relative overflow-hidden">
      {/* Background Ambience */}
      <div className="absolute top-0 left-0 w-full h-full bg-[url('https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1470&auto=format&fit=crop')] bg-cover bg-center opacity-10"></div>
      <div className="absolute inset-0 bg-gradient-to-b from-dark-950/80 via-dark-950 to-dark-950"></div>

      <div className="relative z-10 w-full max-w-sm space-y-8 animate-fade-in">
        <div className="text-center space-y-2">
          <h1 className="text-4xl font-display font-black text-gold-500 tracking-tighter">FOCUSFLOW</h1>
          <p className="text-gray-400 text-sm font-medium">Rejoignez l'élite. Maîtrisez votre destin.</p>
        </div>

        <div className="bg-dark-900/50 backdrop-blur-xl border border-white/10 p-8 rounded-2xl shadow-2xl">
          <form onSubmit={handleAuth} className="space-y-4">
            
            {isSignUp && (
              <div className="space-y-1">
                <label className="text-xs font-bold text-gray-500 uppercase ml-1">Pseudo</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input
                    type="text"
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    maxLength={15}
                    className="w-full bg-dark-950 border border-dark-700 rounded-lg py-3 pl-10 pr-4 text-white focus:border-gold-500 focus:outline-none transition-colors"
                    placeholder="Votre nom de guerre"
                  />
                </div>
              </div>
            )}

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-lg py-3 pl-10 pr-4 text-white focus:border-gold-500 focus:outline-none transition-colors"
                  placeholder="exemple@email.com"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-bold text-gray-500 uppercase ml-1">Mot de passe</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-dark-950 border border-dark-700 rounded-lg py-3 pl-10 pr-4 text-white focus:border-gold-500 focus:outline-none transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <Button 
              type="submit" 
              fullWidth 
              className="mt-6 font-bold tracking-wide"
              disabled={isLoading}
            >
              {isLoading ? <Loader2 className="animate-spin mx-auto" /> : (
                <span className="flex items-center justify-center gap-2">
                  {isSignUp ? "S'INSCRIRE" : "SE CONNECTER"} <ArrowRight size={18} />
                </span>
              )}
            </Button>
          </form>

          <div className="mt-4 pt-4 border-t border-white/5">
             <button
               onClick={loginAsGuest}
               className="w-full py-2 rounded-lg border border-dark-700 text-gray-400 text-xs font-bold uppercase hover:bg-dark-800 hover:text-white transition-all flex items-center justify-center gap-2"
             >
               <ShieldAlert size={14} /> Mode Invité (Démo)
             </button>
          </div>

          <div className="mt-6 text-center">
            <button 
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs text-gray-400 hover:text-gold-500 transition-colors font-medium"
            >
              {isSignUp ? "Déjà un compte ? Se connecter" : "Pas encore de compte ? S'inscrire"}
            </button>
          </div>
        </div>
        
        <p className="text-center text-[10px] text-gray-600">
          En continuant, vous acceptez nos conditions d'utilisation et notre politique de discipline.
        </p>
      </div>
    </div>
  );
};
