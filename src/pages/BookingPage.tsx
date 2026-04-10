import React, { useState } from 'react';
import { Calendar, Clock, MapPin, User, Phone, Mail, FileText, CheckCircle, AlertCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import SEO from '../components/SEO';
import { appointmentService, leadService } from '../lib/supabase';
import toast from 'react-hot-toast';
import CustomSelect from '../components/CustomSelect';

const BookingPage: React.FC = () => {
    const { t } = useLanguage();

    const [formData, setFormData] = useState({
        name: '',
        phone: '',
        email: '',
        serviceDetails: '',
        date: '',
        time: ''
    });

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const availableHours = [
        '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00', '17:00'
    ];

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        setFormData(prev => ({
            ...prev,
            [e.target.name]: e.target.value
        }));
    };

    const handleBooking = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        setError(null);

        try {
            // 1. Construct start_time and end_time
            const startTime = new Date(`${formData.date}T${formData.time}:00`);
            if (isNaN(startTime.getTime())) {
                throw new Error("Invalid date or time selected.");
            }

            const endTime = new Date(startTime.getTime() + 60 * 60 * 1000); // 1 hour later
            const startTimeISO = startTime.toISOString();

            // 2. Check for conflicts
            const hasConflict = await appointmentService.checkConflict(startTimeISO);

            if (hasConflict) {
                setError("This time slot is already booked. Please select another time.");
                toast.error("Time slot unavailable.");
                setIsSubmitting(false);
                return;
            }

            // 3. Create lead
            const leadId = await leadService.submitLead({
                full_name: formData.name,
                email: formData.email,
                phone: formData.phone,
                product_id: null,
                product_name: 'Service Appointment',
                product_type: null,
                notes: `Appointment Request: ${formData.serviceDetails}`,
            });

            // 4. Create appointment
            await appointmentService.create({
                lead_id: leadId,
                customer_id: null,
                title: `Service Appointment: ${formData.name}`,
                description: formData.serviceDetails,
                start_time: startTimeISO,
                end_time: endTime.toISOString(),
                location: 'Mantash Automotive Showroom',
                status: 'scheduled'
            });

            // 5. Success -> redirect to WhatsApp
            toast.success("Appointment Request Submitted!");

            const message = `Hi team! I'm ${formData.name} (${formData.phone}).\nI just scheduled a service appointment for ${formData.date} at ${formData.time}.\nService details: ${formData.serviceDetails}\nPlease confirm my appointment!`;
            const encodedMessage = encodeURIComponent(message);

            // Reset form
            setFormData({ name: '', phone: '', email: '', serviceDetails: '', date: '', time: '' });
            setIsSubmitting(false);

            window.open(`https://wa.me/96170994538?text=${encodedMessage}`, '_blank');

        } catch (error) {
            const err = error as Error;
            console.error(err);
            setError(err.message || "Failed to schedule appointment. Please try again.");
            toast.error(err.message || "Booking failed.");
            setIsSubmitting(false);
        }
    };

    return (
        <div className="bg-white text-gray-900 min-h-screen pt-20">
            <SEO
                title="Book a Service"
                description="Schedule an appointment or service with MANTASH AUTOMOTIVES in Beirut."
                url="/booking"
            />

            {/* Hero Section */}
            <section className="py-2 md:py-16 px-4 md:px-6 text-center relative overflow-hidden bg-white geometric-bg">
                <div className="relative max-w-4xl mx-auto">
                    <h1 className="font-display text-xl md:text-5xl font-bold mb-1 md:mb-6 animate-slide-up text-gray-900">
                        {t('nav.bookService')}
                    </h1>
                    <p className="text-xs md:text-xl text-gray-600 animate-slide-up delay-300">
                        Schedule an appointment with our expert technicians
                    </p>
                </div>
            </section>

            {/* Main Content */}
            <section className="py-4 md:py-16 px-3 md:px-6 bg-gray-50 border-y border-gray-100 geometric-bg">
                <div className="max-w-4xl mx-auto grid md:grid-cols-5 gap-4 md:gap-12">

                    {/* Form Side */}
                    <div className="md:col-span-3 bg-white p-4 md:p-8 border border-gray-200 shadow-sm rounded-sm">
                        <h2 className="text-base md:text-2xl font-bold mb-3 md:mb-6 text-gray-900">Appointment Details</h2>

                        {error && (
                            <div className="mb-6 bg-red-50 text-red-600 p-4 rounded-md flex items-start gap-3 border border-red-100">
                                <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
                                <p className="text-sm font-medium">{error}</p>
                            </div>
                        )}

                        <form onSubmit={handleBooking} className="space-y-3 md:space-y-6">
                            <div className="grid grid-cols-2 md:grid-cols-2 gap-3 md:gap-6">
                                <div className="space-y-1 md:space-y-2">
                                    <label className="text-xs md:text-sm font-bold text-gray-700 flex items-center gap-1 md:gap-2">
                                        <User className="w-3 h-3 md:w-4 md:h-4 text-brand-orange" />
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="name"
                                        required
                                        value={formData.name}
                                        onChange={handleInputChange}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-md px-3 py-2 md:px-4 md:py-3 text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all"
                                        placeholder="John Doe"
                                    />
                                </div>

                                <div className="space-y-1 md:space-y-2">
                                    <label className="text-xs md:text-sm font-bold text-gray-700 flex items-center gap-1 md:gap-2">
                                        <Phone className="w-3 h-3 md:w-4 md:h-4 text-brand-orange" />
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        required
                                        value={formData.phone}
                                        onChange={handleInputChange}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-md px-3 py-2 md:px-4 md:py-3 text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all"
                                        placeholder="+961 70 123 456"
                                    />
                                </div>
                            </div>

                            <div className="space-y-1 md:space-y-2">
                                <label className="text-xs md:text-sm font-bold text-gray-700 flex items-center gap-1 md:gap-2">
                                    <Mail className="w-3 h-3 md:w-4 md:h-4 text-brand-orange" />
                                    Email Address
                                </label>
                                <input
                                    type="email"
                                    name="email"
                                    value={formData.email}
                                    onChange={handleInputChange}
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-md px-3 py-2 md:px-4 md:py-3 text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all"
                                    placeholder="john@example.com"
                                />
                            </div>

                            <div className="space-y-1 md:space-y-2">
                                <label className="text-xs md:text-sm font-bold text-gray-700 flex items-center gap-1 md:gap-2">
                                    <FileText className="w-3 h-3 md:w-4 md:h-4 text-brand-orange" />
                                    Service Requirements *
                                </label>
                                <textarea
                                    name="serviceDetails"
                                    required
                                    value={formData.serviceDetails}
                                    onChange={handleInputChange}
                                    className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-md px-3 py-2 md:px-4 md:py-3 text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all min-h-[70px] md:min-h-[100px]"
                                    placeholder="Describe the service or issue (e.g., Oil change, Brake check...)"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 md:gap-6">
                                <div className="space-y-1 md:space-y-2">
                                    <label className="text-xs md:text-sm font-bold text-gray-700 flex items-center gap-1 md:gap-2">
                                        <Calendar className="w-3 h-3 md:w-4 md:h-4 text-brand-orange" />
                                        Preferred Date *
                                    </label>
                                    <input
                                        type="date"
                                        name="date"
                                        required
                                        min={new Date().toISOString().split('T')[0]}
                                        value={formData.date}
                                        onChange={handleInputChange}
                                        className="w-full bg-gray-50 border border-gray-200 text-gray-900 rounded-md px-2 py-1.5 md:px-4 md:py-3 text-xs md:text-sm focus:outline-none focus:border-brand-orange focus:ring-1 focus:ring-brand-orange transition-all"
                                    />
                                </div>

                                <div className="space-y-1 md:space-y-2">
                                    <label className="text-xs md:text-sm font-bold text-gray-700 flex items-center gap-1 md:gap-2">
                                        <Clock className="w-3 h-3 md:w-4 md:h-4 text-brand-orange" />
                                        Preferred Time *
                                    </label>
                                    <CustomSelect
                                        value={formData.time}
                                        onChange={val => setFormData(prev => ({ ...prev, time: val }))}
                                        variant="light"
                                        className="w-full text-xs md:text-sm"
                                        placeholder="Select a time"
                                        name="time"
                                        options={availableHours.map(h => ({ value: h, label: h }))}
                                    />
                                </div>
                            </div>

                            <button
                                type="submit"
                                disabled={isSubmitting}
                                className="w-full bg-brand-orange text-white font-bold py-3 md:py-4 rounded-md shadow-md hover:bg-orange-600 transition-all flex justify-center items-center gap-2 disabled:opacity-70 text-sm md:text-base"
                            >
                                {isSubmitting ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                        Scheduling...
                                    </>
                                ) : (
                                    <>
                                        <CheckCircle className="w-5 h-5" />
                                        Book & Confirm via WhatsApp
                                    </>
                                )}
                            </button>
                        </form>
                    </div>

                    {/* Info Side */}
                    <div className="md:col-span-2 space-y-8">
                        <div className="bg-white p-8 border border-gray-200 shadow-sm rounded-sm">
                            <h3 className="font-display text-xl font-bold mb-6 text-gray-900">Important Information</h3>
                            <ul className="space-y-4 text-sm text-gray-600">
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-brand-orange/10 text-brand-orange flex items-center justify-center flex-shrink-0 font-bold mt-0.5">1</span>
                                    <span>Select your preferred date and time. If it's already booked, we'll notify you immediately.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-brand-orange/10 text-brand-orange flex items-center justify-center flex-shrink-0 font-bold mt-0.5">2</span>
                                    <span>Provide details about your service needs so we can prepare.</span>
                                </li>
                                <li className="flex gap-3">
                                    <span className="w-6 h-6 rounded-full bg-brand-orange/10 text-brand-orange flex items-center justify-center flex-shrink-0 font-bold mt-0.5">3</span>
                                    <span>After submission, you will be redirected to WhatsApp to confirm your appointment with a real person. <strong>No appointment is confirmed without this step.</strong></span>
                                </li>
                            </ul>
                        </div>

                        <div className="bg-gray-900 text-white p-8 rounded-sm shadow-xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-32 h-32 bg-brand-orange opacity-10 blur-3xl rounded-full"></div>
                            <h3 className="font-bold text-lg mb-4">Need immediate assistance?</h3>
                            <p className="text-gray-400 text-sm mb-6">Our team is ready to help you directly.</p>

                            <div className="space-y-4">
                                <a href="tel:+96170994538" className="flex items-center gap-3 hover:text-brand-orange transition-colors">
                                    <Phone className="w-5 h-5 text-brand-orange" />
                                    <span className="font-medium">+961 70 994 538</span>
                                </a>
                                <div className="flex items-center gap-3">
                                    <MapPin className="w-5 h-5 text-brand-orange" />
                                    <span className="font-medium">Haret Hreik, Beirut</span>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>
            </section>
        </div>
    );
};

export default BookingPage;
