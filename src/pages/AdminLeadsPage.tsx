import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { leadService, type Lead } from '../lib/supabase';
import { Phone, Mail, MapPin, Calendar, ExternalLink } from 'lucide-react';

export const AdminLeadsPage = () => {
    const [leads, setLeads] = useState<Lead[]>([]);
    const [loading, setLoading] = useState(true);
    const { user } = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        if (!user) {
            navigate('/admin/login');
            return;
        }
        loadLeads();
    }, [user, navigate]);

    const loadLeads = async () => {
        try {
            setLoading(true);
            const data = await leadService.getAll();
            setLeads(data);
        } catch {
            // Quiet fail to avoid intrusive errors in dashboard
        } finally {
            setLoading(false);
        }
    };

    const handleStatusUpdate = async (id: string, status: Lead['status']) => {
        try {
            await leadService.updateStatus(id, status);
            await loadLeads();
        } catch {
            alert('Failed to update lead status');
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center pt-20">
                <div className="animate-spin border-4 border-red-600 border-t-transparent h-12 w-12 mx-auto"></div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 pt-20">
            <div className="bg-white shadow">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-gray-900">Lead Management</h1>
                            <p className="text-gray-600 mt-1">Track and manage your customer inquiries</p>
                        </div>
                        <button
                            onClick={() => navigate('/admin')}
                            className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors font-bold"
                        >
                            Back to Inventory
                        </button>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 gap-6">
                    {leads.length === 0 ? (
                        <div className="bg-white rounded-lg shadow p-12 text-center text-gray-500">
                            No leads captured yet.
                        </div>
                    ) : (
                        leads.map((lead) => (
                            <div
                                key={lead.id}
                                className={`bg-white rounded-lg shadow-sm border-l-4 p-6 transition-all hover:shadow-md ${lead.status === 'new' ? 'border-red-600' :
                                    lead.status === 'contacted' ? 'border-blue-500' : 'border-green-500'
                                    }`}
                            >
                                <div className="flex flex-col md:flex-row justify-between gap-6">
                                    {/* Customer Info */}
                                    <div className="flex-1 space-y-4">
                                        <div className="flex items-center justify-between">
                                            <h3 className="text-xl font-bold text-gray-900">{lead.full_name}</h3>
                                            <div className="flex items-center gap-2 text-xs text-white/80">
                                                <Calendar className="h-3 w-3" />
                                                {lead.created_at ? new Date(lead.created_at).toLocaleDateString() : 'N/A'} at {lead.created_at ? new Date(lead.created_at).toLocaleTimeString() : 'N/A'}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div className="flex items-center gap-3 text-gray-600">
                                                <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                                                    <Phone className="h-4 w-4" />
                                                </div>
                                                <a href={`tel:${lead.phone}`} className="hover:text-red-600 font-medium">
                                                    {lead.phone}
                                                </a>
                                            </div>

                                            {lead.email && (
                                                <div className="flex items-center gap-3 text-gray-600">
                                                    <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                                                        <Mail className="h-4 w-4" />
                                                    </div>
                                                    <a href={`mailto:${lead.email}`} className="hover:text-red-600 font-medium truncate">
                                                        {lead.email}
                                                    </a>
                                                </div>
                                            )}

                                            {lead.notes && (
                                                <div className="flex items-center gap-3 text-gray-600 sm:col-span-2">
                                                    <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
                                                        <MapPin className="h-4 w-4" />
                                                    </div>
                                                    <span className="font-medium text-xs">{lead.notes}</span>
                                                </div>
                                            )}

                                            <div className="flex items-center gap-3 text-gray-600">
                                                <div className="w-8 h-8 bg-brand-orange text-white rounded flex items-center justify-center">
                                                    <ExternalLink className="h-4 w-4" />
                                                </div>
                                                <span className="font-medium text-gray-900">
                                                    {lead.product_name}
                                                    <span className="text-xs ml-2 uppercase text-white/80">({lead.product_type})</span>
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Actions & Status */}
                                    <div className="flex flex-row md:flex-col justify-between items-end gap-3 min-w-[150px]">
                                        <div className="flex flex-col gap-2 w-full">
                                            <label className="text-[10px] uppercase tracking-widest text-white/80 font-bold">Status Control</label>
                                            <select
                                                value={lead.status}
                                                onChange={(e) => handleStatusUpdate(lead.id, e.target.value as Lead['status'])}
                                                className={`w-full p-2 rounded border font-bold text-sm ${lead.status === 'new' ? 'bg-red-50 border-red-200 text-red-700' :
                                                    lead.status === 'contacted' ? 'bg-blue-50 border-blue-200 text-blue-700' :
                                                        'bg-green-50 border-green-200 text-green-700'
                                                    }`}
                                            >
                                                <option value="new">🔴 New Lead</option>
                                                <option value="contacted">🔵 Contacted</option>
                                                <option value="qualified">🟡 Qualified</option>
                                                <option value="closed">🟢 Closed/Sold</option>
                                                <option value="lost">⚪ Lost</option>
                                            </select>
                                        </div>

                                        <div className="flex gap-2">
                                            <a
                                                href={`https://wa.me/${(lead.phone || '').replace(/[^0-9]/g, '')}`}
                                                target="_blank"
                                                className="p-3 bg-green-500 text-white rounded-lg hover:bg-green-600 transition-colors shadow-sm"
                                                title="Chat on WhatsApp"
                                            >
                                                <MessageCircle size={20} />
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

// Helper component for WhatsApp icon
const MessageCircle = ({ size }: { size: number }) => (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-11.8 8.5 8.5 0 0 1 7.6 11.8L22 22l-1-7.5z" />
    </svg>
);

export default AdminLeadsPage;
