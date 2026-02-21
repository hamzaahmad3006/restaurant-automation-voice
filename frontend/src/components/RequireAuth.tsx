import React, { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';

type Props = {
    children: React.ReactElement;
};

const RequireAuth: React.FC<Props> = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const [authed, setAuthed] = useState(false);

    useEffect(() => {
        let mounted = true;
        supabase.auth.getSession().then(({ data }) => {
            if (!mounted) return;
            setAuthed(Boolean(data.session));
            setLoading(false);
        });
        const { data: subscription } = supabase.auth.onAuthStateChange((_event, session) => {
            setAuthed(Boolean(session));
        });
        return () => {
            mounted = false;
            subscription.subscription.unsubscribe();
        };
    }, []);

    if (loading) {
        return (
            <div className="flex items-center justify-center h-screen text-gray-400">
                Loading...
            </div>
        );
    }

    if (!authed) {
        return <Navigate to="/auth/login" replace />;
    }

    return children;
};

export default RequireAuth;
