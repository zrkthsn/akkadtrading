import React from 'react';
import { Phone, MapPin, Clock, Instagram, MessageCircle } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import SEO from '../components/SEO';

const ContactPage: React.FC = () => {
  const { t } = useLanguage();

  const contactMethods = [
    {
      icon: Phone,
      title: t('contact.phone'),
      details: '‪+961 70 994 538‬',
      action: () => window.open('tel:+96170994538')
    },
    {
      icon: MessageCircle,
      title: t('contact.whatsapp'),
      details: t('contact.whatsappDetail'),
      action: () => {
        const message = "Hi! I'm interested in your automotive from MANTASH AUTOMOTIVES.";
        window.open(`https://wa.me/96170994538?text=${encodeURIComponent(message)}`, '_blank');
      }
    },
    {
      icon: Instagram,
      title: t('contact.instagram'),
      details: '@mantash_motorcycles',
      action: () => window.open('https://www.instagram.com/mantash_motorcycles/', '_blank')
    },
    {
      icon: MapPin,
      title: t('contact.location'),
      details: 'Haret Hreik, Beirut',
      action: () => window.open('https://maps.app.goo.gl/zSPvupVPmiZwTgZSA', '_blank')
    }
  ];

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title="Contact Us"
        description="Get in touch with MANTASH AUTOMOTIVES in Beirut. Visit our showroom or contact us via WhatsApp."
        url="/contact"
      />
      {/* Hero Section */}
      <section className="py-24 md:py-32 px-6 text-center relative overflow-hidden bg-white geometric-bg">
        <div className="relative max-w-4xl mx-auto">
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 md:mb-8 animate-slide-up text-gray-900">
            {t('contact.title')}
          </h1>
          <p className="text-lg md:text-2xl text-gray-600 mb-8 md:mb-12 animate-slide-up delay-300 leading-relaxed">
            {t('contact.subtitle')}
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
                <h3 className="text-xl font-bold mb-2 text-gray-900">{method.title}</h3>
                <p className="text-gray-500 text-sm">{method.details}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Map & Info */}
      <section className="py-32 px-6 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-4xl mx-auto">
            <div className="space-y-8 animate-slide-up">
              <div className="overflow-hidden">
                <div className="h-80 relative">
                  <iframe
                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3313.4030938000906!2d35.5204869!3d33.8535011!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x151f17785fe679b1%3A0xa0d04221ced0db5!2sMantash%20Motorcycles!5e0!3m2!1sar!2slb!4v1771974836399!5m2!1sar!2slb"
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
                <h3 className="font-display text-2xl font-bold mb-6 text-gray-900">{t('contact.visitShowroom')}</h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <MapPin className="h-6 w-6 text-brand-orange mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-gray-900">{t('contact.address')}</div>
                      <div className="text-gray-600 text-sm">Haret Hreik, Beirut</div>
                    </div>
                  </div>

                  <div className="flex items-start gap-4">
                    <Clock className="h-6 w-6 text-brand-orange mt-1 flex-shrink-0" />
                    <div>
                      <div className="font-semibold mb-1 text-gray-900">{t('contact.hours')}</div>
                      <div className="text-gray-600 text-sm">
                        {t('contact.hours.monFri')}<br />
                        {t('contact.hours.saturday')}<br />
                        {t('contact.hours.sunday')}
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