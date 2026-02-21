import React, { useState } from 'react';
import { handleLogin } from './useLogin';
import { Lock, Mail, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const LoginPage: React.FC = () => {
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const onSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        await handleLogin(email, password);
    };

    return (
        <div className="flex items-center justify-center h-screen bg-slate-950 p-6">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="glass-panel p-10 w-full max-w-md space-y-8"
            >
                <div className="text-center">
                    <h1 className="text-4xl font-bold gradient-text">Welcome Back</h1>
                    <p className="text-gray-400 mt-2">Log in to your AI Assistant dashboard</p>
                </div>

                <form onSubmit={onSubmit} className="space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <Mail size={16} /> Email Address
                        </label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all"
                            placeholder="name@example.com"
                            required
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <Lock size={16} /> Password
                        </label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all"
                            placeholder="••••••••"
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        className="w-full bg-sky-600 hover:bg-sky-500 p-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-sky-600/20"
                    >
                        Sign In <ArrowRight size={20} />
                    </button>
                </form>

                <div className="text-center text-sm">
                    <span className="text-gray-500">Don't have an account? </span>
                    <Link to="/auth/register" className="text-sky-400 hover:text-sky-300 font-medium">Sign Up</Link>
                </div>
            </motion.div>
        </div>
    );
};

export default LoginPage;
