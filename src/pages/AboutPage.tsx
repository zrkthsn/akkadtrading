import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Building2, Clock, MapPin, MessageCircle, Phone, ShieldCheck, Truck } from 'lucide-react';
import SEO from '../components/SEO';
import { WHATSAPP_PHONE_NUMBER } from '../lib/whatsapp';

const AboutPage: React.FC = () => {
  const aboutSchema = {
    '@context': 'https://schema.org',
    '@type': 'AboutPage',
    name: 'About Akkad Trading',
    description:
      'Akkad Trading (Akkad Six Stars Motorcycles) on Mitein Street, Tripoli — official SYM agent in Lebanon, direct motorcycle importer, retail showroom, and nationwide B2B distributor.',
    url: 'https://akkadtrading.com/about',
    mainEntity: {
      '@type': 'MotorcycleDealer',
      name: 'Akkad Trading',
      alternateName: 'Akkad Six Stars Motorcycles',
      foundingLocation: {
        '@type': 'Place',
        name: 'Tripoli, Lebanon',
      },
      address: {
        '@type': 'PostalAddress',
        streetAddress: 'Mitein Street',
        addressLocality: 'Tripoli',
        addressRegion: 'North Governorate',
        addressCountry: 'LB',
      },
      telephone: '+96176666686',
      email: 'akkadsixstars@hotmail.com',
      url: 'https://akkadtrading.com',
      sameAs: [
        `https://wa.me/${WHATSAPP_PHONE_NUMBER}`,
        'https://www.instagram.com/akkadtrading_lebanon/?hl=en',
        'https://www.facebook.com/SymMotorcycles/',
      ],
    },
  };

  const pillars = [
    {
      icon: ShieldCheck,
      title: 'Official SYM Agent in Lebanon',
      description:
        'Direct international sourcing of the full SYM scooter and motorcycle lineup, backed by official dealer support.',
    },
    {
      icon: Building2,
      title: 'Tripoli Retail Showroom',
      description:
        'Located on Mitein Street — Tripoli’s main motorcycle hub — welcoming riders to view bikes, compare models, and get expert advice.',
    },
    {
      icon: Truck,
      title: 'Wholesale & B2B Distribution',
      description:
        'Supplying motorcycles, scooters, and bulk replacement components to sub-dealers, retailers, and workshops across Lebanon.',
    },
  ];

  const waUrl = `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(
    "Hi! I'd like to learn more about Akkad Trading and your motorcycle lineup."
  )}`;

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      <SEO
        title="About Us | Akkad Trading — Official SYM Agent in Lebanon"
        description="Based on Mitein Street in Tripoli, Akkad Trading (Akkad Six Stars Motorcycles) is the official SYM agent in Lebanon — direct importer, retail showroom, and B2B distributor."
        keywords="Akkad Trading, Akkad Six Stars Motorcycles, official SYM agent Lebanon, motorcycle dealer Tripoli, Mitein Street motorcycles, SYM Lebanon"
        url="/about"
        schema={aboutSchema}
      />

      {/* Intro Section */}
      <section className="py-14 md:py-24 px-5 sm:px-6 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          <div className="lg:col-span-7 text-center lg:text-left">
            <span className="mb-4 inline-flex items-center gap-2 rounded-full bg-red-600 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white">
              <BadgeCheck className="h-4 w-4" /> Official SYM Agent in Lebanon
            </span>
            <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-black tracking-tight text-gray-950 leading-[1.05]">
              About <span className="text-red-600">Akkad Trading</span>
            </h1>
            <p className="mt-5 text-base sm:text-lg md:text-xl text-gray-600 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Based on Tripoli&apos;s main motorcycle hub on <strong>Mitein Street</strong>,{' '}
              <strong>Akkad Trading</strong> (Akkad Six Stars Motorcycles) is an established direct
              importer, wholesale supplier, and retail showroom serving riders, workshops, and
              sub-dealers across Lebanon.
            </p>
            <div className="mt-8 flex flex-wrap justify-center lg:justify-start gap-3">
              <Link
                to="/sym"
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-7 py-3.5 text-sm sm:text-base font-bold text-white hover:bg-red-700 transition shadow-md shadow-red-600/20"
              >
                <span>Explore SYM Models</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/inventory"
                className="inline-flex items-center gap-2 rounded-full border-2 border-gray-900 px-7 py-3.5 text-sm sm:text-base font-bold text-gray-900 hover:border-red-600 hover:text-red-600 transition"
              >
                <span>All Brands</span>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[240px] sm:max-w-[300px] lg:max-w-md">
              <img
                src="/logo.jpg"
                alt="Akkad Trading Logo"
                className="w-full h-auto object-contain mix-blend-multiply"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars */}
      <section className="py-14 md:py-20 px-5 sm:px-6 bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="mb-10 md:mb-12 text-center lg:text-left">
            <div className="w-16 h-1 bg-red-600 mx-auto lg:mx-0 mb-4" />
            <h2 className="font-display text-3xl sm:text-4xl font-black text-gray-950">
              What We Do
            </h2>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {pillars.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="border-t-2 border-red-600 pt-6 flex flex-col items-start"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 text-red-600">
                  <Icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-extrabold text-gray-950 mb-2">
                  {title}
                </h3>
                <p className="text-gray-600 text-sm sm:text-base leading-relaxed">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Showroom & Headquarters */}
      <section className="py-14 md:py-20 px-5 sm:px-6 bg-gray-50 border-b border-gray-100">
        <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-red-600">
              Headquarters &amp; Showroom
            </span>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-black text-gray-950">
              Visit Us in Tripoli
            </h2>
            <p className="mt-4 text-gray-600 leading-relaxed">
              Whether you are looking for a new SYM scooter, a street motorcycle, or wholesale
              supply for your shop or garage, our team on Mitein Street is ready to assist.
            </p>

            <div className="mt-8 space-y-4 text-sm sm:text-base">
              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold text-gray-950">Address</div>
                  <div className="text-gray-600">
                    Mitein Street, Tripoli, North Governorate, Lebanon (CRRQ+W4C)
                  </div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold text-gray-950">Opening Hours</div>
                  <div className="text-gray-600">Saturday – Thursday: 8:00 AM – 4:00 PM</div>
                  <div className="text-gray-600">Friday: Closed</div>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-red-600 mt-0.5 shrink-0" />
                <div>
                  <div className="font-bold text-gray-950">Phone &amp; WhatsApp</div>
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
            </div>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col gap-4 lg:items-end justify-center">
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-red-600 px-8 py-4 text-base font-bold text-white hover:bg-red-700 transition shadow-lg shadow-red-600/20 w-full sm:w-auto lg:w-72"
            >
              <MessageCircle className="h-5 w-5" />
              <span>Chat on WhatsApp</span>
            </a>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-white border-2 border-gray-900 px-8 py-4 text-base font-bold text-gray-900 hover:border-red-600 hover:text-red-600 transition w-full sm:w-auto lg:w-72"
            >
              <span>Directions &amp; Contact</span>
              <ArrowRight className="h-5 w-5" />
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;
