import React, { useState } from 'react';
import { X, Send, User, Phone, Mail, FileText, Loader2, Bike } from 'lucide-react';
import { leadService } from '../lib/supabase';
import toast from 'react-hot-toast';

interface RequestVehicleModalProps {
    isOpen: boolean;
    onClose: () => void;
}

const RequestVehicleModal: React.FC<RequestVehicleModalProps> = ({
    isOpen,
    onClose
}) => {
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
        brand: '',
        model: '',
        notes: ''
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        const productName = `Requested: ${formData.brand} ${formData.model}`.trim() || 'Requested: Specific Vehicle';

        try {
            // Save lead to database
            await leadService.submitLead({
                full_name: formData.fullName,
                phone: formData.phone,
                email: formData.email || null,
                product_id: null,
                product_name: productName,
                product_type: 'vehicle',
                notes: `Specific Vehicle Request. Brand: ${formData.brand}. Model: ${formData.model}. Additional Notes: ${formData.notes}`
            });

            toast.success('Your request has been received!');
            setSuccess(true);

            // Short delay before redirecting to WhatsApp
            setTimeout(() => {
                const message = `Hi! I'm looking for a specific vehicle. Brand: ${formData.brand || 'Any'}, Model: ${formData.model || 'Any'}. ${formData.notes ? `Notes: ${formData.notes}` : ''}`;
                const encodedMessage = encodeURIComponent(message);
                const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
                window.open(whatsappUrl, '_blank');
                onClose();
                // Reset state after closing
                setTimeout(() => {
                    setSuccess(false);
                    setFormData({ fullName: '', phone: '', email: '', brand: '', model: '', notes: '' });
                }, 500);
            }, 1500);

        } catch (err: unknown) {
            const error = err as Error;
            console.error('Error submitting vehicle request:', error);
            toast.error(`Failed to register request: ${error.message || 'Unknown error'}. Please try again.`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-xl bg-white overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                {/* Top Accent Bar */}
                <div className="h-1.5 w-full bg-brand-orange"></div>

                {/* Header */}
                <div className="bg-white py-4 px-6 flex items-center justify-between border-b border-gray-100">
                    <h2 className="text-black font-display font-bold text-xl uppercase tracking-wider flex items-center gap-2">
                        <Bike className="h-5 w-5 text-brand-orange" /> Request a Vehicle
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-brand-orange hover:rotate-90 transition-all duration-300"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-6 md:p-8 overflow-y-auto">
                    {success ? (
                        <div className="text-center py-12 animate-scale-in">
                            <div className="w-20 h-20 bg-brand-orange/10 rounded-full flex items-center justify-center mx-auto mb-6">
                                <Send className="h-10 w-10 text-brand-orange" />
                            </div>
                            <h3 className="text-2xl font-bold mb-4 text-black">Request Sent!</h3>
                            <p className="text-gray-600">
                                Redirecting you to WhatsApp to discuss your requested vehicle with our team...
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="mb-6 space-y-2">
                                <p className="text-gray-600 text-sm">
                                    Can't find exactly what you're looking for? Let us know the details and our team will help source it for you.
                                </p>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 md:gap-6">
                                    {/* Full Name */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <User className="h-3 w-3 text-brand-orange" /> Full Name
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 p-3 focus:border-brand-orange focus:bg-white focus:outline-none transition-all text-black"
                                            placeholder="John Doe"
                                        />
                                    </div>

                                    {/* Phone Number */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <Phone className="h-3 w-3 text-brand-orange" /> Phone Number
                                        </label>
                                        <input
                                            required
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 p-3 focus:border-brand-orange focus:bg-white focus:outline-none transition-all text-black"
                                            placeholder="+961 XX XXX XXX"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="space-y-2 sm:col-span-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <Mail className="h-3 w-3 text-brand-orange" /> Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 p-3 focus:border-brand-orange focus:bg-white focus:outline-none transition-all text-black"
                                            placeholder="john@example.com"
                                        />
                                    </div>

                                    {/* Brand */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            Brand
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.brand}
                                            onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 p-3 focus:border-brand-orange focus:bg-white focus:outline-none transition-all text-black"
                                            placeholder="e.g. Yamaha, Honda"
                                        />
                                    </div>

                                    {/* Model */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            Model
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.model}
                                            onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 p-3 focus:border-brand-orange focus:bg-white focus:outline-none transition-all text-black"
                                            placeholder="e.g. R6, CBR600RR"
                                        />
                                    </div>

                                    {/* Additional Notes */}
                                    <div className="space-y-2 sm:col-span-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <FileText className="h-3 w-3 text-brand-orange" /> Additional Notes (Year, Color, etc.)
                                        </label>
                                        <textarea
                                            rows={2}
                                            value={formData.notes}
                                            onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 p-3 focus:border-brand-orange focus:bg-white focus:outline-none transition-all text-black resize-none"
                                            placeholder="Specific year, preferred color, budget, etc."
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={loading}
                                    type="submit"
                                    className="w-full bg-brand-orange text-white py-4 font-bold text-lg hover:bg-black transition-all duration-300 flex items-center justify-center gap-3 active:scale-[0.98] disabled:opacity-50 shadow-lg shadow-brand-orange/20"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="h-6 w-6 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-6 w-6" />
                                            Submit Request
                                        </>
                                    )}
                                </button>
                                <p className="text-[10px] text-center text-gray-400 uppercase tracking-widest">
                                    Clicking "Submit Request" will open WhatsApp after processing.
                                </p>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default RequestVehicleModal;
