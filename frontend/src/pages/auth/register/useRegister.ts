import { supabase } from '../../../lib/supabase';

export const handleRegister = async (name: string, email: string, password: string): Promise<void> => {
    const { error } = await supabase.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: name
            }
        }
    });
    if (error) {
        alert(error.message);
        return;
    }
    alert('Account created! Please check your email to confirm, then login.');
    window.location.href = '/auth/login';
};
