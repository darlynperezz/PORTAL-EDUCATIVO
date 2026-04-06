import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { User } from '@supabase/supabase-js';
import { supabase, Profile } from '../lib/supabase';

interface AuthContextType {
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  signUp: (email: string, password: string, fullName: string, role: 'teacher' | 'student') => Promise<void>;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .maybeSingle();

    if (!error && data) {
      setProfile(data);
    }
  };

  useEffect(() => {
    const mockUserData = localStorage.getItem('mock_user');
    const mockProfileData = localStorage.getItem('mock_profile');

    if (mockUserData && mockProfileData) {
      setUser(JSON.parse(mockUserData));
      setProfile(JSON.parse(mockProfileData));
    }

    setLoading(false);
  }, []);

  const signUp = async (email: string, password: string, fullName: string, role: 'teacher' | 'student') => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
    });

    if (error) throw error;

    if (data.user) {
      const { error: profileError } = await supabase
        .from('profiles')
        .insert({
          id: data.user.id,
          full_name: fullName,
          role: role,
        });

      if (profileError) throw profileError;
    }
  };

  const signIn = async (email: string, password: string) => {
    const roleMap: Record<string, 'admin' | 'teacher' | 'student'> = {
      'admin': 'admin',
      'teacher': 'teacher',
      'student': 'student',
      'profesor': 'teacher',
      'estudiante': 'student',
      'administrador': 'admin',
    };

    const normalizedEmail = email.toLowerCase().trim();
    let role: 'admin' | 'teacher' | 'student' = 'student';

    for (const [key, value] of Object.entries(roleMap)) {
      if (normalizedEmail.includes(key)) {
        role = value;
        break;
      }
    }

    const mockUser = {
      id: `mock-${role}-${Date.now()}`,
      email: email,
      aud: 'authenticated',
      role: 'authenticated',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    } as User;

    setUser(mockUser);

    const mockProfile: Profile = {
      id: mockUser.id,
      full_name: email.split('@')[0] || 'User',
      role: role,
      created_at: new Date().toISOString(),
    };

    setProfile(mockProfile);

    localStorage.setItem('mock_user', JSON.stringify(mockUser));
    localStorage.setItem('mock_profile', JSON.stringify(mockProfile));
  };

  const signOut = async () => {
    localStorage.removeItem('mock_user');
    localStorage.removeItem('mock_profile');
    setUser(null);
    setProfile(null);
  };

  const refreshProfile = async () => {
    if (user) {
      await loadProfile(user.id);
    }
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, signUp, signIn, signOut, refreshProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
