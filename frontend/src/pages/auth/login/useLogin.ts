import { supabase } from '../../../lib/supabase';

export const handleLogin = async (email: string, password: string): Promise<void> => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
        alert(error.message);
        return;
    }
    window.location.href = '/dashboard/chat';
};
