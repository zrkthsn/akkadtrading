import React, { useState } from 'react';
import { CheckCircle2, Mail, MessageCircle } from 'lucide-react';
import toast from 'react-hot-toast';
import SEO from '../components/SEO';
import { WHATSAPP_PHONE_NUMBER } from '../lib/whatsapp';

const REGIONS = [
  'Tripoli & North',
  'Beirut',
  'Mount Lebanon',
  'Bekaa',
  'South Lebanon',
  'Nabatieh',
  'Akkar',
  'Other',
];

const BUSINESS_TYPES = [
  'Showroom / Dealer',
  'Workshop / Garage',
  'Parts Retailer',
  'New Business',
];

const INTEREST_OPTIONS = [
  'SYM Bikes',
  'Other Brands',
  'Spare Parts',
];

const VOLUME_OPTIONS = [
  '1–5 / mo',
  '5–15 / mo',
  '15+ / mo',
  'Parts only',
];

const DistributorPage: React.FC = () => {
  const [form, setForm] = useState({
    fullName: '',
    businessName: '',
    phone: '',
    email: '',
    region: '',
    businessType: '',
    volume: '',
    notes: '',
  });
  const [interests, setInterests] = useState<string[]>(['SYM Bikes']);
  const [submitted, setSubmitted] = useState(false);

  const toggleInterest = (item: string) => {
    setInterests(prev =>
      prev.includes(item) ? prev.filter(x => x !== item) : [...prev, item]
    );
  };

  const buildSummaryText = () => {
    const lines = [
      'New Distributor Application — Akkad Trading',
      `Full Name: ${form.fullName}`,
      `Business: ${form.businessName}`,
      `Phone / WhatsApp: ${form.phone}`,
      form.email ? `Email: ${form.email}` : null,
      `Region: ${form.region}`,
      `Business Type: ${form.businessType}`,
      interests.length ? `Interested In: ${interests.join(', ')}` : null,
      form.volume ? `Est. Volume: ${form.volume}` : null,
      form.notes ? `Notes: ${form.notes}` : null,
    ].filter(Boolean);
    return lines.join('\n');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.businessName.trim() || !form.phone.trim() || !form.region || !form.businessType) {
      toast.error('Please fill in all required fields.');
      return;
    }

    const message = buildSummaryText();
    window.open(
      `https://wa.me/${WHATSAPP_PHONE_NUMBER}?text=${encodeURIComponent(message)}`,
      '_blank',
      'noopener,noreferrer'
    );
    setSubmitted(true);
    toast.success('Application ready — sent via WhatsApp!');
  };

  const handleEmailFallback = () => {
    const subject = `Distributor Application — ${form.businessName || form.fullName}`;
    const body = buildSummaryText();
    window.location.href = `mailto:akkadsixstars@hotmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };

  const inputClass =
    'w-full border border-gray-300 bg-white px-2.5 py-2 sm:px-3 sm:py-2.5 text-xs sm:text-sm text-gray-900 focus:border-red-600 focus:outline-none';
  const labelClass =
    'block text-[10px] sm:text-xs font-bold uppercase tracking-wider text-gray-700 mb-1';

  return (
    <div className="bg-white text-gray-900 min-h-[100svh] pt-20 flex items-center">
      <SEO
        title="Become a Distributor | Akkad Trading — Official SYM Agent in Lebanon"
        description="Apply to become an authorized SYM sub-dealer or wholesale partner with Akkad Trading in Lebanon."
        keywords="SYM distributor Lebanon, motorcycle wholesale Lebanon, Akkad Trading B2B"
        url="/distributor"
      />

      <section className="w-full max-w-2xl mx-auto px-4 sm:px-6 py-4 sm:py-8">
        {submitted ? (
          <div className="text-center py-6 space-y-4">
            <div className="w-12 h-12 mx-auto rounded-full bg-green-50 text-green-600 flex items-center justify-center">
              <CheckCircle2 className="h-7 w-7" />
            </div>
            <h1 className="font-display text-2xl sm:text-3xl font-black text-gray-950">
              Application Prepared
            </h1>
            <p className="text-xs sm:text-sm text-gray-600 max-w-md mx-auto">
              Opened in WhatsApp for our B2B team at <strong>+961 76 666 686</strong>.
            </p>
            <div className="grid grid-cols-2 gap-2.5 max-w-sm mx-auto pt-2">
              <button
                type="button"
                onClick={handleEmailFallback}
                className="inline-flex items-center justify-center gap-1.5 border-2 border-gray-900 px-4 py-2.5 text-xs sm:text-sm font-bold text-gray-900 hover:border-red-600 hover:text-red-600 transition"
              >
                <Mail className="h-4 w-4" /> Email Copy
              </button>
              <button
                type="button"
                onClick={() => setSubmitted(false)}
                className="inline-flex items-center justify-center bg-red-600 px-4 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-red-700 transition"
              >
                Submit Another
              </button>
            </div>
          </div>
        ) : (
          <div>
            <div className="mb-4 sm:mb-6">
              <div className="w-10 h-1 bg-red-600 mb-2" />
              <h1 className="font-display text-2xl sm:text-3xl font-black text-gray-950 leading-tight">
                Become a <span className="text-red-600">Distributor</span>
              </h1>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label className={labelClass}>
                    Full Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={e => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Your name"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>
                    Business Name <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={form.businessName}
                    onChange={e => setForm({ ...form, businessName: e.target.value })}
                    placeholder="Showroom / shop"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label className={labelClass}>
                    WhatsApp / Phone <span className="text-red-600">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="+961 70 123 456"
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className={labelClass}>Email</label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    placeholder="Optional"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label className={labelClass}>
                    Region <span className="text-red-600">*</span>
                  </label>
                  <select
                    required
                    value={form.region}
                    onChange={e => setForm({ ...form, region: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Select region</option>
                    {REGIONS.map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>
                    Business Type <span className="text-red-600">*</span>
                  </label>
                  <select
                    required
                    value={form.businessType}
                    onChange={e => setForm({ ...form, businessType: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Select type</option>
                    {BUSINESS_TYPES.map(b => (
                      <option key={b} value={b}>{b}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className={labelClass}>Interested In</label>
                <div className="grid grid-cols-3 gap-2">
                  {INTEREST_OPTIONS.map(item => {
                    const active = interests.includes(item);
                    return (
                      <button
                        key={item}
                        type="button"
                        onClick={() => toggleInterest(item)}
                        className={`py-2 px-2 text-[11px] sm:text-xs font-bold border text-center transition ${
                          active
                            ? 'bg-red-600 border-red-600 text-white'
                            : 'bg-white border-gray-300 text-gray-700 hover:border-red-600 hover:text-red-600'
                        }`}
                      >
                        {item}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5 sm:gap-4">
                <div>
                  <label className={labelClass}>Monthly Volume</label>
                  <select
                    value={form.volume}
                    onChange={e => setForm({ ...form, volume: e.target.value })}
                    className={inputClass}
                  >
                    <option value="">Optional</option>
                    {VOLUME_OPTIONS.map(v => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={labelClass}>Notes</label>
                  <input
                    type="text"
                    value={form.notes}
                    onChange={e => setForm({ ...form, notes: e.target.value })}
                    placeholder="Optional message"
                    className={inputClass}
                  />
                </div>
              </div>

              <div className="pt-2 grid grid-cols-2 gap-2.5 sm:gap-3">
                <button
                  type="submit"
                  className="bg-red-600 hover:bg-red-700 text-white font-bold py-3 px-3 text-xs sm:text-sm uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
                >
                  <MessageCircle className="h-4 w-4 shrink-0" />
                  <span>WhatsApp</span>
                </button>
                <button
                  type="button"
                  onClick={handleEmailFallback}
                  className="border-2 border-gray-900 hover:border-red-600 hover:text-red-600 text-gray-900 font-bold py-3 px-3 text-xs sm:text-sm uppercase tracking-wider inline-flex items-center justify-center gap-1.5 transition"
                >
                  <Mail className="h-4 w-4 shrink-0" />
                  <span>Email</span>
                </button>
              </div>
            </form>
          </div>
        )}
      </section>
    </div>
  );
};

export default DistributorPage;
