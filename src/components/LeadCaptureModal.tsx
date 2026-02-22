import React, { useState } from 'react';
import { X, Send, User, Phone, Mail, MapPin, Loader2 } from 'lucide-react';
import { leadService } from '../lib/supabase';

interface LeadCaptureModalProps {
    isOpen: boolean;
    onClose: () => void;
    productName: string;
    productId?: string;
    productType?: 'automotive' | 'accessory' | 'part';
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
            await leadService.create({
                full_name: formData.fullName,
                phone: formData.phone,
                email: formData.email || null,
                location: formData.location || null,
                product_id: productId || null,
                product_name: productName,
                product_type: productType || null
            });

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

        } catch (error: any) {
            console.error('Error submitting lead:', error);
            alert(`Failed to register request: ${error.message || 'Unknown error'}. Please try again.`);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-brand-orange/90 backdrop-blur-sm animate-fade-in">
            <div className="relative w-full max-w-lg bg-brand-orange border-2 border-white overflow-hidden shadow-[0_0_50px_rgba(255,255,255,0.1)]">
                {/* Header Ribbon */}
                <div className="bg-white py-3 px-6 flex items-center justify-between">
                    <h2 className="text-brand-orange font-display font-bold text-xl uppercase tracking-wider">
                        Inquiry Request
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-brand-orange hover:rotate-90 transition-transform duration-300"
                    >
                        <X className="h-6 w-6" />
                    </button>
                </div>

                <div className="p-8">
                    {success ? (
                        <div className="text-center py-12 animate-scale-in">
                            <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center mx-auto mb-6">
                                <Send className="h-10 w-10 text-brand-orange" />
                            </div>
                            <h3 className="text-2xl font-bold mb-4">Request Sent!</h3>
                            <p className="text-white/80">
                                Redirecting you to WhatsApp to complete your inquiry for <br />
                                <span className="text-white font-semibold">{productName}</span>...
                            </p>
                        </div>
                    ) : (
                        <>
                            <div className="mb-8">
                                <p className="text-white/80 text-sm uppercase tracking-widest mb-2 font-semibold">Interested in</p>
                                <div className="text-2xl font-display font-bold border-l-4 border-white pl-4 py-2 bg-white/5">
                                    {productName}
                                </div>
                            </div>

                            <form onSubmit={handleSubmit} className="space-y-6">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    {/* Full Name */}
                                    <div className="space-y-2">
                                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <User className="h-3 w-3" /> Full Name
                                        </label>
                                        <input
                                            required
                                            type="text"
                                            value={formData.fullName}
                                            onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                            className="w-full bg-brand-orange border border-gray-800 p-3 focus:border-white focus:outline-none transition-colors text-white"
                                            placeholder="John Doe"
                                        />
                                    </div>

                                    {/* Phone Number */}
                                    <div className="space-y-2">
                                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <Phone className="h-3 w-3" /> Phone Number
                                        </label>
                                        <input
                                            required
                                            type="tel"
                                            value={formData.phone}
                                            onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                            className="w-full bg-brand-orange border border-gray-800 p-3 focus:border-white focus:outline-none transition-colors text-white"
                                            placeholder="+961 XX XXX XXX"
                                        />
                                    </div>

                                    {/* Email */}
                                    <div className="space-y-2">
                                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <Mail className="h-3 w-3" /> Email Address
                                        </label>
                                        <input
                                            type="email"
                                            value={formData.email}
                                            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                            className="w-full bg-brand-orange border border-gray-800 p-3 focus:border-white focus:outline-none transition-colors text-white"
                                            placeholder="john@example.com"
                                        />
                                    </div>

                                    {/* Location */}
                                    <div className="space-y-2">
                                        <label className="text-xs uppercase tracking-widest text-gray-500 font-bold flex items-center gap-2">
                                            <MapPin className="h-3 w-3" /> Location
                                        </label>
                                        <input
                                            type="text"
                                            value={formData.location}
                                            onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                                            className="w-full bg-brand-orange border border-gray-800 p-3 focus:border-white focus:outline-none transition-colors text-white"
                                            placeholder="City, Region"
                                        />
                                    </div>
                                </div>

                                <button
                                    disabled={loading}
                                    type="submit"
                                    className="w-full bg-white text-brand-orange py-4 font-bold text-lg hover:bg-zinc-200 transition-all duration-300 flex items-center justify-center gap-3 active:scale-95 disabled:opacity-50"
                                >
                                    {loading ? (
                                        <>
                                            <Loader2 className="h-6 w-6 animate-spin" />
                                            Processing...
                                        </>
                                    ) : (
                                        <>
                                            <Send className="h-6 w-6" />
                                            Acquire & Continue to WhatsApp
                                        </>
                                    )}
                                </button>

                                <p className="text-[10px] text-center text-gray-600 uppercase tracking-tighter">
                                    By clicking "Acquire & Continue", you agree to be contacted via WhatsApp regarding your inquiry.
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
