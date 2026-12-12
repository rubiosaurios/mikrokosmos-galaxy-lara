import React, { useState, useEffect } from 'react';
import { supabase } from './supabaseClient';
import Auth from './Auth';
import ProfileView from './ProfileView';
import CalendarView from './CalendarView';
import { Sparkles, LogOut, User, Calendar } from 'lucide-react';

export default function App() {
  const [session, setSession] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('profile');

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();

    if (data) setProfile(data);
    setLoading(false);
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0d071a] text-purple-300">
        <Sparkles className="w-8 h-8 animate-spin text-fuchsia-400" />
      </div>
    );
  }

  if (!session) {
    return <Auth />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0d071a] via-[#170b2e] to-[#0f0620] text-purple-50">
      <header className="border-b border-purple-800/40 bg-[#130924]/80 backdrop-blur-md sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-6 h-6 text-fuchsia-400" />
            <span className="font-bold text-lg bg-gradient-to-r from-purple-200 to-fuchsia-300 bg-clip-text text-transparent">
              Mikrokosmos Galaxy Lara
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('profile')}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium flex items-center gap-1.5 transition ${
                activeTab === 'profile'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:bg-purple-900/40'
              }`}
            >
              <User className="w-4 h-4" />
              <span>Mi Perfil</span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`px-3 py-1.5 rounded-xl text-sm font-medium flex items-center gap-1.5 transition ${
                activeTab === 'calendar'
                  ? 'bg-purple-600 text-white'
                  : 'text-purple-300 hover:bg-purple-900/40'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Cumpleaños</span>
            </button>

            <button
              onClick={handleLogout}
              title="Cerrar sesión"
              className="p-2 rounded-xl text-purple-300 hover:text-red-300 hover:bg-red-950/40 transition"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        {activeTab === 'profile' && (
          <ProfileView
            profile={profile}
            onProfileUpdated={() => fetchProfile(session.user.id)}
          />
        )}

        {activeTab === 'calendar' && (
          <CalendarView currentUserId={session.user.id} />
        )}
      </main>
    </div>
  );
}
