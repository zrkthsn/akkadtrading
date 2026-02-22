import React from 'react';
import { Phone, MapPin, Clock, Instagram, MessageCircle } from 'lucide-react';

const ContactPage: React.FC = () => {

  const contactMethods = [
    {
      icon: Phone,
      title: 'Phone',
      details: '‪+961 70 994 538‬',
      action: () => window.open('tel:+96170994538')
    },
    {
      icon: MessageCircle,
      title: 'WhatsApp',
      details: 'Chat with us instantly',
      action: () => {
        const message = "Hi! I'm interested in your automotive from MANTASH AUTOMOTIVES.";
        const encodedMessage = encodeURIComponent(message);
        const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
        window.open(whatsappUrl, '_blank');
      }
    },
    {
      icon: Instagram,
      title: 'Instagram',
      details: '@mantash_motorcycles',
      action: () => window.open('https://www.instagram.com/mantash_motorcycles/', '_blank')
    },
    {
      icon: MapPin,
      title: 'Location',
      details: 'Haret Hreik, Beirut',
      action: () => window.open('https://share.google/4U5icGeW8sgWrxo62', '_blank')
    }
  ];

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-32 px-6 text-center relative overflow-hidden bg-white geometric-bg">
        <div className="relative max-w-4xl mx-auto">
          <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-8 animate-slide-up text-gray-900">
            Let's Connect
          </h1>
          <p className="text-xl md:text-2xl text-gray-600 mb-12 animate-slide-up delay-300 leading-relaxed">
            Ready to find your perfect ride? Our experts are here to help you every step of the way
          </p>
        </div>
      </section>

      {/* Contact Methods */}
      <section className="py-20 px-6 text-gray-900 bg-gray-50 border-y border-gray-100 geometric-bg">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {contactMethods.map((method, index) => (
              <button
                key={method.title}
                onClick={method.action}
                className="border border-gray-200 bg-white p-8 text-center group hover:shadow-md hover:border-brand-orange transition-all duration-300 rounded-sm"
                style={{ animationDelay: `${index * 150}ms` }}
              >
                <div className="w-16 h-16 mx-auto mb-6 flex items-center justify-center transition-all duration-300">
                  <method.icon className="h-8 w-8 text-brand-orange group-hover:scale-110 transition-transform" />
                </div>
                <h3 className="text-xl font-bold mb-2 text-gray-900">
                  {method.title}
                </h3>
                <p className="text-gray-500 text-sm">{method.details}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Contact Form & Map */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-4xl mx-auto">
            {/* Map & Info */}
            <div className="space-y-8 animate-slide-up">
              <div className="overflow-hidden">
                <div className="h-80 relative">
                  <iframe
                    src="https://share.google/4U5icGeW8sgWrxo62"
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

              <div className="border border-gray-200 bg-white shadow-sm rounded-sm p-8">
                <h3 className="font-display text-2xl font-bold mb-6 text-gray-900">Visit Our Showroom</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-6 w-6 text-brand-orange mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-gray-900">Address</div>
                      <div className="text-gray-600 text-sm">
                        <br />

                        Haret Hreik, Beirut
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock className="h-6 w-6 text-brand-orange mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-gray-900">Hours</div>
                      <div className="text-gray-600 text-sm">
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