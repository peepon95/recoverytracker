import { useEffect, useState, useCallback } from 'react';
import { supabase } from '@/lib/supabase';
import { Profile, OnboardingState } from '@/types';

export function useProfile(userId: string | undefined) {
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchProfile = useCallback(async () => {
    if (!userId) {
      setProfile(null);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data } = await supabase
      .from('profiles')
      .select('*')
      .eq('id', userId)
      .single();
    setProfile(data);
    setLoading(false);
  }, [userId]);

  useEffect(() => { fetchProfile(); }, [fetchProfile]);

  const completeOnboarding = async (data: OnboardingState) => {
    if (!userId) return { error: new Error('No user') };
    const { error } = await supabase.from('profiles').upsert({
      id: userId,
      ...data,
      onboarding_completed: true,
      updated_at: new Date().toISOString(),
    });
    if (!error) await fetchProfile();
    return { error };
  };

  const updateProfile = async (updates: Partial<Profile>) => {
    if (!userId) return { error: new Error('No user') };
    const { error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId);
    if (!error) await fetchProfile();
    return { error };
  };

  const recoveryPercent = (() => {
    if (!profile?.injury_date || !profile?.total_recovery_months) return 0;
    const start = new Date(profile.injury_date).getTime();
    const totalMs = profile.total_recovery_months * 30 * 24 * 60 * 60 * 1000;
    const elapsed = Date.now() - start;
    return Math.min(100, Math.round((elapsed / totalMs) * 100));
  })();

  return { profile, loading, completeOnboarding, updateProfile, recoveryPercent, refetch: fetchProfile };
}
