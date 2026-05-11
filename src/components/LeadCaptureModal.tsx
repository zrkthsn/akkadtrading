import React, { useState } from 'react';
import { X, Send, User, Phone, Mail, MapPin, Loader2 } from 'lucide-react';
import { leadService } from '../lib/supabase';
import toast from 'react-hot-toast';

/**
 * @deprecated This component is no longer used in the main inquiry flow.
 * Inquiries now redirect directly to WhatsApp via the openWhatsApp utility in src/lib/whatsapp.ts.
 */

interface LeadCaptureModalProps {
    isOpen: boolean;
    onClose: () => void;
    productName: string;
    productId?: string;
    productType?: 'vehicle' | 'accessory' | 'part';
    whatsappMessage?: string;
}

const LeadCaptureModal: React.FC<LeadCaptureModalProps> = ({
    isOpen,
    onClose,
    productName,
    productId,
    productType,
    whatsappMessage
}) => {
    const [formData, setFormData] = useState({
        fullName: '',
        phone: '',
        email: '',
        location: ''
    });
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);

        try {
            // Save lead to database
            await leadService.submitLead({
                full_name: formData.fullName,
                phone: formData.phone,
                email: formData.email || null,
                product_id: productId || null,
                product_name: productName,
                product_type: productType || null,
                notes: formData.location ? `Location: ${formData.location}` : null
            });

            toast.success('Your inquiry has been received!');
            setSuccess(true);

            // Short delay before redirecting to WhatsApp
            setTimeout(() => {
                const encodedMessage = encodeURIComponent(whatsappMessage || `Hi! I'm interested in ${productName}.`);
                const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
                window.open(whatsappUrl, '_blank');
                onClose();
                // Reset state after closing
                setTimeout(() => {
                    setSuccess(false);
                    setFormData({ fullName: '', phone: '', email: '', location: '' });
                }, 500);
            }, 1500);

        } catch (err: unknown) {
            const error = err as Error;
            console.error('Error submitting lead:', error);
            toast.error(`Failed to register request: ${error.message || 'Unknown error'}. Please try again.`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-lg bg-white overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
                {/* Top Accent Bar */}
                <div className="h-1.5 w-full bg-brand-orange"></div>

                {/* Header */}
                <div className="bg-white py-4 px-6 flex items-center justify-between border-b border-gray-100">
                    <h2 className="text-black font-display font-bold text-xl uppercase tracking-wider">
                        Inquiry Request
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
                                Redirecting you to WhatsApp to complete your inquiry for <br />
                                <span className="text-brand-orange font-semibold">{productName}</span>...
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8">
                                <p className="text-gray-500 text-[10px] uppercase tracking-[0.2em] mb-2 font-bold">Interested in</p>
                                <div className="text-xl md:text-2xl font-display font-bold border-l-4 border-brand-orange pl-4 py-2 bg-gray-50">
                                    {productName}
                                </div>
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
                                    <div className="space-y-2">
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

                                    {/* Location */}
                                    <div className="space-y-2">
                                        <label className="text-[10px] uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <MapPin className="h-3 w-3 text-brand-orange" /> Location
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full bg-gray-50 border border-gray-200 p-3 focus:border-brand-orange focus:bg-white focus:outline-none transition-all text-black"
                                            placeholder="City, Region"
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
                                            Acquire & Continue
                                        </>
                                    )}
                                </button>

                                <p className="text-[10px] text-center text-gray-400 uppercase tracking-widest">
                                    Clicking "Acquire & Continue" will open WhatsApp.
                                </p>
                            </form>
                        </>
                    )}
                </div>
            </div>
        </div>
    );
};

export default LeadCaptureModal;
