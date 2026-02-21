import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Auth } from './pages/auth';
import * as Dashboard from './pages/dashboard';
import Sidebar from './components/Sidebar';
import RequireAuth from './components/RequireAuth';
import './index.css';

const App: React.FC = () => {
    return (
        <Router>
            <Routes>
                <Route path="/auth/login" element={<Auth.Login />} />
                <Route path="/auth/register" element={<Auth.Register />} />
                <Route
                    path="/dashboard/chat"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.Chat /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/dashboard/cart"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.Cart /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/dashboard/prompt"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.PromptEditor /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/dashboard/knowledge"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.KnowledgeViewer /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/dashboard/settings/menu"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.MenuSettings /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/dashboard/settings/profile"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.ProfileSettings /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/dashboard/settings/voice"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.VoiceSettings /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route
                    path="/dashboard/settings/ai"
                    element={
                        <RequireAuth>
                            <Sidebar><Dashboard.AISettings /></Sidebar>
                        </RequireAuth>
                    }
                />
                <Route path="/" element={<Navigate to="/dashboard/chat" />} />
            </Routes>
        </Router>
    );
};

export default App;
