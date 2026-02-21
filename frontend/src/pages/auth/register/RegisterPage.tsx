import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { User, Mail, Lock, ArrowRight, ArrowLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { handleRegister } from './useRegister';

const RegisterPage: React.FC = () => {
    const [name, setName] = useState<string>('');
    const [email, setEmail] = useState<string>('');
    const [password, setPassword] = useState<string>('');

    const onSubmit = async (e: React.FormEvent): Promise<void> => {
        e.preventDefault();
        await handleRegister(name, email, password);
    };

    return (
        <div className="flex items-center justify-center h-screen bg-slate-950 p-6 relative overflow-hidden">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] bg-sky-600/10 blur-[150px] rounded-full" />
            <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[50%] bg-blue-600/10 blur-[150px] rounded-full" />

            <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-panel p-10 w-full max-w-lg space-y-8 z-10"
            >
                <div>
                    <Link to="/auth/login" className="text-gray-400 hover:text-white flex items-center gap-2 text-sm transition-colors mb-4 group w-fit">
                        <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" /> Back to Login
                    </Link>
                    <h1 className="text-4xl font-bold gradient-text">Create Account</h1>
                    <p className="text-gray-400 mt-2">Join our AI-powered restaurant experience.</p>
                </div>

                <form onSubmit={onSubmit} className="space-y-5">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300 flex items-center gap-2">
                            <User size={16} /> Full Name
                        </label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setName(e.target.value)}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-4 focus:ring-2 focus:ring-sky-500/50 outline-none transition-all"
                            placeholder="John Doe"
                            required
                        />
                    </div>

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
                        className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-500 hover:to-blue-500 p-4 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-sky-600/20 mt-4 active:scale-95"
                    >
                        Sign Up <ArrowRight size={20} />
                    </button>
                </form>

                <div className="text-center text-sm pt-4 border-t border-white/5">
                    <span className="text-gray-500">Already have an account? </span>
                    <Link to="/auth/login" className="text-sky-400 hover:text-sky-300 font-medium">Log In</Link>
                </div>
            </motion.div>
        </div>
    );
};

export default RegisterPage;
