import React from 'react';
import { Phone, MapPin, Clock, MessageCircle, Instagram, Facebook, Mail } from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';
import SEO from '../components/SEO';

const INSTAGRAM_URL = 'https://www.instagram.com/akkadtrading_lebanon/?hl=en';
const FACEBOOK_URL = 'https://www.facebook.com/SymMotorcycles/';

const ContactPage: React.FC = () => {
  const { t } = useLanguage();

  const contactMethods = [
    {
      icon: Phone,
      title: t('contact.phone'),
      details: '+961 76 666 686',
      action: () => window.open('tel:+96176666686'),
    },
    {
      icon: MessageCircle,
      title: t('contact.whatsapp'),
      details: t('contact.whatsappDetail'),
      action: () => {
        const message = "Hi! I'm interested in motorcycles from Akkad Trading.";
        window.open(`https://wa.me/96176666686?text=${encodeURIComponent(message)}`, '_blank');
      },
    },
    {
      icon: Instagram,
      title: 'Instagram',
      details: '@akkadtrading_lebanon',
      action: () => window.open(INSTAGRAM_URL, '_blank', 'noopener,noreferrer'),
    },
    {
      icon: Facebook,
      title: 'Facebook',
      details: 'SYM Motorcycles',
      action: () => window.open(FACEBOOK_URL, '_blank', 'noopener,noreferrer'),
    },
  ];

  const contactSchema = {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: 'Contact Akkad Trading',
    description:
      'Get in touch with Akkad Trading on Mitein Street, Tripoli, Lebanon — Official SYM Agent in Lebanon. WhatsApp: +961 76 666 686.',
    url: 'https://akkadtrading.com/contact',
    mainEntity: {
      '@type': 'MotorcycleDealer',
      name: 'Akkad Trading',
      telephone: '+96176666686',
      email: 'akkadsixstars@hotmail.com',
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Mitein Street',
        addressLocality: 'Tripoli',
        addressCountry: 'LB',
      },
      geo: {
        '@type': 'GeoCoordinates',
        latitude: 34.4367,
        longitude: 35.8497,
      },
      openingHoursSpecification: [
        {
          '@type': 'OpeningHoursSpecification',
          dayOfWeek: ['Saturday', 'Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday'],
          opens: '08:00',
          closes: '16:00',
        },
      ],
      sameAs: [
        'https://wa.me/96176666686',
        INSTAGRAM_URL,
        FACEBOOK_URL,
      ],
    },
  };

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title="Contact Us | Akkad Trading — Official SYM Agent in Lebanon"
        description="Visit Akkad Trading showroom on Mitein Street, Tripoli, Lebanon or contact us on WhatsApp (+961 76 666 686), Instagram, and Facebook."
        keywords="Akkad Trading contact, SYM agent Lebanon contact, motorcycle showroom Tripoli, Mitein Street motorcycles, WhatsApp +961 76 666 686"
        url="/contact"
        schema={contactSchema}
      />

      {/* Header */}
      <section className="py-12 md:py-20 px-4 sm:px-6 text-center bg-white border-b border-gray-100">
        <div className="max-w-3xl mx-auto">
          <div className="w-16 h-1 bg-red-600 mx-auto mb-4" />
          <h1 className="font-display text-3xl sm:text-5xl md:text-6xl font-black mb-3 sm:mb-5 text-gray-950">
            {t('contact.title')}
          </h1>
          <p className="text-sm sm:text-lg md:text-xl text-gray-600 leading-relaxed">
            {t('contact.subtitle')}
          </p>
        </div>
      </section>

      {/* Contact Methods & Socials */}
      <section className="py-10 md:py-16 px-4 sm:px-6 text-gray-900 bg-white">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6">
            {contactMethods.map(method => (
              <button
                key={method.title}
                type="button"
                onClick={method.action}
                className="border border-gray-200 bg-white p-5 sm:p-8 text-center group hover:border-red-600 transition-all duration-200"
              >
                <div className="w-11 h-11 sm:w-14 sm:h-14 mx-auto mb-3 sm:mb-5 flex items-center justify-center rounded-full bg-red-50 text-red-600 group-hover:bg-red-600 group-hover:text-white transition-colors">
                  <method.icon className="h-5 w-5 sm:h-6 sm:w-6" />
                </div>
                <h3 className="text-sm sm:text-lg font-extrabold mb-1 text-gray-900">{method.title}</h3>
                <p className="text-gray-500 text-xs sm:text-sm break-all">{method.details}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Map & Showroom Info */}
      <section className="py-10 md:py-16 px-4 sm:px-6 bg-gray-50 border-t border-gray-100">
        <div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-6 md:gap-8 items-stretch">
          <div className="border border-gray-200 bg-white p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <h2 className="font-display text-2xl sm:text-3xl font-black mb-6 text-gray-950">
                {t('contact.visitShowroom')}
              </h2>
              <div className="space-y-4 text-sm sm:text-base">
                <div className="flex items-start gap-3">
                  <MapPin className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900">{t('contact.address')}</div>
                    <a
                      href="https://www.google.com/maps/search/?api=1&query=CRRQ%2BW4C+Tripoli+Lebanon"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-gray-600 hover:text-red-600 transition-colors"
                    >
                      Mitein Street, Tripoli, Lebanon (CRRQ+W4C)
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900">Phone Numbers</div>
                    <div className="text-gray-600">
                      Mobile / WhatsApp:{' '}
                      <a href="tel:+96176666686" className="font-semibold text-gray-900 hover:text-red-600">
                        +961 76 666 686
                      </a>
                    </div>
                    <div className="text-gray-600">
                      Landline:{' '}
                      <a href="tel:+9616444344" className="font-semibold text-gray-900 hover:text-red-600">
                        +961 6 444 344
                      </a>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900">Email</div>
                    <a
                      href="mailto:akkadsixstars@hotmail.com"
                      className="text-gray-600 hover:text-red-600 transition-colors break-all"
                    >
                      akkadsixstars@hotmail.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Clock className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                  <div>
                    <div className="font-bold text-gray-900">{t('contact.hours')}</div>
                    <div className="text-gray-600">
                      {t('contact.hours.monFri')}<br />
                      {t('contact.hours.saturday')}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="overflow-hidden border border-gray-200 bg-white min-h-[300px]">
            <iframe
              src="https://www.google.com/maps?q=CRRQ%2BW4C%20Tripoli%20Lebanon&output=embed"
              width="100%"
              height="100%"
              className="min-h-[300px]"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="Akkad Trading Tripoli Showroom"
            />
          </div>
        </div>
      </section>
    </div>
  );
};

export default ContactPage;
