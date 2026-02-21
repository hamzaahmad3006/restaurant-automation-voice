import React, { useState } from 'react';
import { Store, MapPin, Phone, Mail, ToggleLeft, ToggleRight, Save } from 'lucide-react';
import { useRestaurantProfile, RestaurantProfileUpdate } from './useRestaurantProfile';

const ProfileSettings: React.FC = () => {
    const {
        profile,
        loading,
        status,
        updateProfile,
        updateStatus,
        setStatus
    } = useRestaurantProfile();

    const [formData, setFormData] = useState<RestaurantProfileUpdate>({});
    const [hasChanges, setHasChanges] = useState(false);

    React.useEffect(() => {
        if (profile) {
            setFormData({
                name: profile.name,
                address: profile.address || '',
                contact_phone: profile.contact_phone || '',
                contact_email: profile.contact_email || ''
            });
        }
    }, [profile]);

    const handleChange = (field: keyof RestaurantProfileUpdate, value: string) => {
        setFormData({ ...formData, [field]: value });
        setHasChanges(true);
    };

    const handleSave = async () => {
        try {
            await updateProfile(formData);
            setHasChanges(false);
        } catch (error) {
            // Error handled in hook
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-[#0f172a] p-8 flex items-center justify-center">
                <div className="text-white text-xl flex items-center gap-3">
                    <div className="w-5 h-5 border-2 border-sky-500 border-t-transparent animate-spin rounded-full" />
                    Loading restaurant profile...
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#0f172a] p-4 md:p-8 animate-fade-in">
            <div className="max-w-4xl mx-auto">
                {/* Header */}
                <div className="mb-8">
                    <h1 className="text-4xl font-bold gradient-text mb-2">Restaurant Profile</h1>
                    <p className="text-gray-400">Manage your restaurant information and operational status</p>
                </div>

                {/* Status Message */}
                {status && (
                    <div className={`mb-6 p-4 rounded-xl animate-slide-up ${status.type === 'success' ? 'bg-green-500/20 border border-green-500/50 text-green-400' : 'bg-red-500/20 border border-red-500/50 text-red-400'}`}>
                        {status.msg}
                    </div>
                )}

                {/* Open/Closed Status Card */}
                <div className="glass-panel p-8 mb-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h2 className="text-2xl font-bold text-white mb-2">Operational Status</h2>
                            <p className="text-gray-400">Control whether your restaurant accepts orders</p>
                        </div>
                        <button
                            onClick={() => updateStatus(!profile?.is_open)}
                            className="flex items-center gap-3 group"
                        >
                            {profile?.is_open ? (
                                <>
                                    <ToggleRight className="text-green-400 group-hover:text-green-300 transition-all" size={48} />
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-green-400 group-hover:text-green-300 transition-all">OPEN</div>
                                        <div className="text-sm text-gray-400">Click to close</div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    <ToggleLeft className="text-gray-500 group-hover:text-gray-400 transition-all" size={48} />
                                    <div className="text-right">
                                        <div className="text-3xl font-bold text-gray-500 group-hover:text-gray-400 transition-all">CLOSED</div>
                                        <div className="text-sm text-gray-400">Click to open</div>
                                    </div>
                                </>
                            )}
                        </button>
                    </div>
                    {!profile?.is_open && (
                        <div className="mt-4 p-4 bg-yellow-500/20 border border-yellow-500/50 rounded-xl">
                            <p className="text-yellow-400 text-sm">⚠️ Your restaurant is currently closed. AI will not accept new orders.</p>
                        </div>
                    )}
                </div>

                {/* Restaurant Information Card */}
                <div className="glass-panel p-8">
                    <h2 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                        <Store size={24} className="text-sky-400" />
                        Restaurant Information
                    </h2>

                    <div className="space-y-6">
                        {/* Restaurant Name */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                <Store size={16} />
                                Restaurant Name
                            </label>
                            <input
                                type="text"
                                value={formData.name || ''}
                                onChange={(e) => handleChange('name', e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                placeholder="Enter restaurant name"
                            />
                        </div>

                        {/* Address */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                <MapPin size={16} />
                                Address
                            </label>
                            <input
                                type="text"
                                value={formData.address || ''}
                                onChange={(e) => handleChange('address', e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                placeholder="Enter full address"
                            />
                        </div>

                        {/* Contact Phone */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                <Phone size={16} />
                                Contact Phone
                            </label>
                            <input
                                type="tel"
                                value={formData.contact_phone || ''}
                                onChange={(e) => handleChange('contact_phone', e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                placeholder="+92 300 1234567"
                            />
                        </div>

                        {/* Contact Email */}
                        <div>
                            <label className="block text-sm font-medium text-gray-300 mb-2 flex items-center gap-2">
                                <Mail size={16} />
                                Contact Email
                            </label>
                            <input
                                type="email"
                                value={formData.contact_email || ''}
                                onChange={(e) => handleChange('contact_email', e.target.value)}
                                className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-sky-500/50 transition-all"
                                placeholder="restaurant@example.com"
                            />
                        </div>

                        {/* Save Button */}
                        <div className="pt-4">
                            <button
                                onClick={handleSave}
                                disabled={!hasChanges}
                                className={`w-full flex items-center justify-center gap-2 px-6 py-4 rounded-xl font-semibold transition-all ${hasChanges
                                    ? 'bg-sky-600 text-white hover:bg-sky-500 shadow-lg shadow-sky-500/20'
                                    : 'bg-white/5 text-gray-500 cursor-not-allowed border border-white/10'
                                    }`}
                            >
                                <Save size={20} />
                                {hasChanges ? 'Save Changes' : 'No Changes'}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Info Card */}
                <div className="mt-6 bg-sky-500/10 border border-sky-500/20 rounded-xl p-4">
                    <p className="text-sky-300 text-sm">
                        💡 <strong>Tip:</strong> Changes to your restaurant profile will be reflected in AI responses immediately.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default ProfileSettings;
