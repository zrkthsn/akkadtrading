import React, { useState } from 'react';
import { Phone, Mail, MapPin, Clock, Send, Instagram, MessageCircle } from 'lucide-react';

const ContactPage: React.FC = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const message = `Hi! My name is ${formData.name}. ${formData.message}\n\nContact Details:\nEmail: ${formData.email}\nPhone: ${formData.phone}`;
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/96103052854?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const contactMethods = [
    {
      icon: Phone,
      title: 'Phone',
      details: '‪+961 03 052 854‬',
      action: () => window.open('tel:+96103052854')
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      details: 'Chat with us instantly',
      action: () => {
        const message = "Hi! I'm interested in your automotive from invelta.";
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/96103052854?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank');
      }
    },
    {
      icon: Instagram,
      title: 'Instagram',
      details: '@invelta.xyz',
      action: () => window.open('https://www.instagram.com/invelta.xyz', '_blank')
    },
    {
      icon: MapPin,
      title: 'Location',
      details: ' Beirut',
      action: () => window.open('', '_blank')
    }
  ];

  return (
    <div className="bg-black text-white min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-32 px-6 text-center relative overflow-hidden">
        <div className="relative max-w-4xl mx-auto">
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-8 animate-slide-up">
            Let's Connect
          </h1>
          <p className="text-xl md:text-2xl text-gray-300 mb-12 animate-slide-up delay-300 leading-relaxed">
            Ready to find your perfect ride? Our experts are here to help you every step of the way
          </p>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-20 px-6 text-white bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactMethods.map((method, index) => (
              <button
                key={method.title}
                onClick={method.action}
                className="border-2 border-white p-8 text-center group hover:bg-black transition-all duration-300 card-hover"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center transition-all duration-300">
                  <method.icon className="h-8 w-8 text-white group-hover:text-gray-300" />
                </div>
                <h3 className="text-xl font-bold mb-2">
                  {method.title}
                </h3>
                <p className="text-gray-300">{method.details}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map */}
      <section className="py-32 px-6 bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-4xl mx-auto">
            {/* Map & Info */}
            <div className="space-y-8 animate-slide-up">
              <div className="overflow-hidden">
                <div className="h-80 relative">
                  <iframe
                    src="https://share.google/wa25FUheOfmOzdvoGb"
                    width="100%"
                    height="100%"
                    style={{ border: 0 }}
                    allowFullScreen
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                    title="Location"
                  />
                </div>
              </div>
              
              <div className="border-2 border-white p-8">
                <h3 className="font-display text-2xl font-bold mb-6">Visit Our Showroom</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-6 w-6 text-white mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1">Address</div>
                      <div className="text-gray-400">
                       <br />
                      
                        Beirut, Lebanon
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-start gap-4">
                    <Clock className="h-6 w-6 text-white mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1">Hours</div>
                      <div className="text-gray-400">
                        Mon-Fri: 9AM-7PM<br />
                        Saturday: 9AM-6PM<br />
                        Sunday: 11AM-5PM
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;