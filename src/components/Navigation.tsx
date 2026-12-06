import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { Menu, X, Phone, ChevronDown } from 'lucide-react';
import { useLanguage, type Language } from '../contexts/LanguageContext';
import { automotiveService } from '../lib/supabase';

const LANG_FLAGS: Record<Language, string> = { en: '🇬🇧', ar: '🇸🇦', ja: '🇯🇵', de: '🇩🇪' };
const LANG_LABELS: Record<Language, string> = { en: 'EN', ar: 'AR', ja: 'JA', de: 'DE' };

interface LanguagePickerProps {
  language: Language;
  setLanguage: (lang: Language) => void;
  isLangMenuOpen: boolean;
  setIsLangMenuOpen: (open: boolean) => void;
  isRtl: boolean;
}

const LanguagePicker: React.FC<LanguagePickerProps> = ({
  language,
  setLanguage,
  isLangMenuOpen,
  setIsLangMenuOpen,
  isRtl,
}) => (
  <div className="relative lang-dropdown">
    <button
      onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
      className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-gray-100 hover:border-brand-orange bg-white transition-all duration-300 group"
    >
      <div className="w-6 h-6 flex items-center justify-center bg-gray-50 rounded group-hover:bg-brand-orange/10 transition-colors">
        <span className="text-base leading-none">{LANG_FLAGS[language]}</span>
      </div>
      <span className="font-bold text-xs text-gray-700 tracking-wider font-heading">{LANG_LABELS[language]}</span>
      <ChevronDown className={`h-3 w-3 text-gray-400 transition-transform duration-300 ${isLangMenuOpen ? 'rotate-180' : ''}`} />
    </button>

    {/* Dropdown Menu */}
    {isLangMenuOpen && (
      <div className={`absolute top-full mt-2 w-40 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden animate-in fade-in slide-in-from-top-2 duration-200 ${isRtl ? 'left-0' : 'right-0'}`}>
        <div className="p-1.5 grid gap-1">
          {(Object.keys(LANG_FLAGS) as Language[]).map(lang => (
            <button
              key={lang}
              onClick={() => {
                setLanguage(lang);
                setIsLangMenuOpen(false);
              }}
              className={`flex items-center justify-between w-full px-3 py-2.5 rounded-lg text-sm transition-all duration-200 ${language === lang
                ? 'bg-gray-50 text-brand-orange font-black shadow-sm'
                : 'text-gray-600 hover:bg-gray-50 hover:text-brand-orange font-medium'
                }`}
            >
              <div className="flex items-center gap-3">
                <span className="text-lg leading-none">{LANG_FLAGS[lang]}</span>
                <span className="font-heading tracking-wide">
                  {lang === 'en' ? 'English' : lang === 'ar' ? 'العربية' : lang === 'ja' ? '日本語' : 'Deutsch'}
                </span>
              </div>
              {language === lang && <div className="w-1.5 h-1.5 rounded-full bg-brand-orange animate-pulse" />}
            </button>
          ))}
        </div>
      </div>
    )}
  </div>
);

const Navigation: React.FC = () => {
  const { language, setLanguage, t, isRtl } = useLanguage();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLangMenuOpen, setIsLangMenuOpen] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isMobileInventoryOpen, setIsMobileInventoryOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const [types, setTypes] = useState<string[]>([]);

  useEffect(() => {
    const fetchTypes = async () => {
      try {
        const vehiclesData = await automotiveService.getAll();
        const uniqueTypes = [...new Set(vehiclesData.filter(v => v.style).map(v => v.style!).filter(Boolean).map(String))].sort();
        setTypes(uniqueTypes);
      } catch (err) {
        console.error('Error loading inventory types for navigation:', err);
      }
    };
    fetchTypes();
  }, []);

  const toggleMobileMenu = () => {
    if (!isMobileMenuOpen) {
      setIsAnimating(true);
      setIsMobileMenuOpen(true);
      // Disable scroll on body when menu is open
      document.body.style.overflow = 'hidden';
    } else {
      setIsAnimating(true);
      document.body.style.overflow = 'auto';
      setTimeout(() => {
        setIsMobileMenuOpen(false);
        setIsAnimating(false);
      }, 300);
    }
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
    setIsAnimating(false);
    document.body.style.overflow = 'auto';
  };

  const navItems = [
    { to: '/', label: t('nav.home') },
    { to: '/sym', label: 'SYM' },
    { to: '/akkad', label: 'Akkad Brand' },
    { to: '/inventory', label: 'All Brands' },
    { to: '/distributor', label: 'Become a Distributor' },
    { to: '/about', label: t('nav.about') },
    { to: '/contact', label: t('nav.contact') },
  ];

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'bg-white shadow-sm' : 'bg-white'}`} dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="w-full max-w-[1600px] mx-auto px-4 xl:px-8">
        <div className="flex items-center justify-between h-20">
          {/* Logo */}
          <NavLink to="/" className="flex items-center gap-2 group shrink-0">
            <div className="relative">
              <img src="/logo.jpg" alt="Logo" className="w-10 h-10 md:w-12 md:h-12 object-contain group-hover:scale-110 transition-transform duration-300 mix-blend-multiply" />
            </div>
            <span className="font-display text-lg md:text-xl xl:text-2xl font-black text-black tracking-wider whitespace-nowrap">{t('home.tagline')}</span>
          </NavLink>

          {/* Desktop Navigation */}
          <div className={`hidden lg:flex items-center gap-x-1.5 xl:gap-x-3 justify-end ms-2 xl:ms-4 overflow-x-auto overflow-y-hidden [&::-webkit-scrollbar]:hidden scrollbar-hide`}>
            {navItems.filter(item => item.to !== '/').map((item) => (
              item.to === '/inventory' ? (
                <div key={item.to} className="relative group nav-dropdown">
                  <NavLink
                    to={item.to}
                    className={({ isActive }) =>
                      `relative px-2 py-2 font-bold transition-all duration-300 font-heading tracking-tight whitespace-nowrap flex items-center gap-1 ${language === 'ja' ? 'text-xs' : 'text-sm'} ${isActive ? 'text-brand-orange' : 'text-gray-600 hover:text-brand-orange'}`
                    }
                  >
                    {item.label}
                    <ChevronDown className="h-3 w-3 text-gray-400 group-hover:rotate-180 transition-transform duration-300" />
                  </NavLink>
                  <div className="absolute top-full left-0 mt-2 w-48 bg-white border border-gray-100 shadow-xl rounded-xl overflow-hidden opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                    <div className="p-1.5 grid gap-1">
                      <NavLink
                        to="/inventory"
                        className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-brand-orange font-bold rounded-lg"
                      >
                        All Types
                      </NavLink>
                      <NavLink
                        to="/sym"
                        className="block px-4 py-2 text-sm text-brand-orange hover:bg-gray-50 font-black rounded-lg"
                      >
                        ✦ All SYM Models
                      </NavLink>
                      {types.map(type => (
                        <NavLink
                          key={type}
                          to={`/inventory?type=${type}`}
                          className="block px-4 py-2 text-sm text-gray-600 hover:bg-gray-50 hover:text-brand-orange font-medium rounded-lg"
                        >
                          {type}
                        </NavLink>
                      ))}
                    </div>
                  </div>
                </div>
              ) : (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `relative px-2 py-2 font-bold transition-all duration-300 font-heading tracking-tight whitespace-nowrap ${language === 'ja' ? 'text-xs' : 'text-sm'
                    } ${isActive ? 'text-brand-orange' : 'text-gray-600 hover:text-brand-orange'}`
                  }
                >
                  {item.label}
                </NavLink>
              )
            ))}
            {/* Language Switcher */}
            <div className="ms-2 border-s border-gray-200 ps-4">
              <LanguagePicker
                language={language}
                setLanguage={setLanguage}
                isLangMenuOpen={isLangMenuOpen}
                setIsLangMenuOpen={setIsLangMenuOpen}
                isRtl={isRtl}
              />
            </div>
          </div>

          {/* Mobile Menu Button */}
          <button onClick={toggleMobileMenu} className="lg:hidden p-3 text-brand-orange hover:text-brand-orange/80 transition-colors">
            {isMobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {(isMobileMenuOpen || isAnimating) && (
          <div className={`lg:hidden bg-white fixed inset-0 z-40 overflow-y-auto overscroll-contain transition-all duration-300 ${isMobileMenuOpen
            ? (isRtl ? 'animate-slide-in-left' : 'animate-slide-in-right')
            : (isRtl ? 'animate-slide-out-left' : 'animate-slide-out-right')
            }`}>
            <div className="px-8 py-8 pt-16 pb-20 min-h-full flex flex-col bg-white">
              {/* Header inside Mobile Drawer: Logo & Language Switcher */}
              <div className="flex items-center justify-between mb-8 flex-shrink-0 border-b border-gray-100 pb-4">
                <NavLink to="/" onClick={closeMobileMenu} className="flex items-center gap-2 group">
                  <img src="/logo.jpg" alt="Logo" className="w-9 h-9 object-contain mix-blend-multiply" />
                  <span className="font-display text-base font-black text-black tracking-wider">{t('home.tagline')}</span>
                </NavLink>

                <div className="relative lang-dropdown">
                  <button
                    onClick={() => setIsLangMenuOpen(!isLangMenuOpen)}
                    className="flex items-center gap-2 px-3 py-2 rounded-lg border-2 border-brand-orange/20 bg-gray-50 text-gray-700 transition-all duration-300"
                  >
                    <span className="text-lg leading-none">{LANG_FLAGS[language]}</span>
                    <span className="font-black font-heading text-xs tracking-wider">{LANG_LABELS[language]}</span>
                    <ChevronDown className={`h-3 w-3 text-brand-orange transition-transform duration-300 ${isLangMenuOpen ? 'rotate-180' : ''}`} />
                  </button>

                  {/* Inline Mobile Dropdown */}
                  {isLangMenuOpen && (
                    <div className={`absolute top-full mt-2 w-48 bg-white border border-gray-100 shadow-2xl rounded-2xl overflow-hidden z-50 animate-in fade-in slide-in-from-top-2 duration-200 ${isRtl ? 'right-0' : 'left-0'}`}>
                      <div className="p-1.5 grid gap-1">
                        {(Object.keys(LANG_FLAGS) as Language[]).map(lang => (
                          <button
                            key={lang}
                            onClick={() => {
                              setLanguage(lang);
                              setIsLangMenuOpen(false);
                            }}
                            className={`flex items-center justify-between w-full px-4 py-3 rounded-xl text-sm transition-all duration-200 ${language === lang
                              ? 'bg-brand-orange/5 text-brand-orange font-black'
                              : 'text-gray-600 hover:bg-gray-50 hover:text-brand-orange'
                              }`}
                          >
                            <div className="flex items-center gap-3">
                              <span className="text-xl leading-none">{LANG_FLAGS[lang]}</span>
                              <span className="font-heading tracking-wide">
                                {lang === 'en' ? 'English' : lang === 'ar' ? 'العربية' : lang === 'ja' ? '日本語' : 'Deutsch'}
                              </span>
                            </div>
                            {language === lang && <div className="w-1.5 h-1.5 rounded-full bg-brand-orange" />}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Navigation Items */}
              <div className="space-y-1.5 mb-8 flex-shrink-0">
                {navItems.map((item) => (
                  item.to === '/inventory' ? (
                    <div key={item.to} className="space-y-1">
                      <button
                        onClick={() => setIsMobileInventoryOpen(!isMobileInventoryOpen)}
                        className={`w-full flex items-center justify-between px-6 py-2.5 font-bold text-lg transition-all duration-300 border-s-4 font-heading tracking-wide ${isMobileInventoryOpen
                          ? 'text-brand-orange bg-brand-orange/5 border-brand-orange'
                          : 'text-gray-700 hover:text-brand-orange hover:bg-gray-50 border-transparent'
                        }`}
                      >
                        {item.label}
                        <ChevronDown className={`h-5 w-5 transition-transform duration-300 ${isMobileInventoryOpen ? 'rotate-180' : ''}`} />
                      </button>
                      
                      {isMobileInventoryOpen && (
                        <div className="pl-10 pr-6 space-y-1 py-2 bg-gray-50/50 rounded-r-lg border-l-2 border-brand-orange/20 ml-6">
                          <NavLink
                            to="/inventory"
                            onClick={closeMobileMenu}
                            className="block px-4 py-2 text-sm text-gray-800 hover:text-brand-orange font-bold transition-colors"
                          >
                            All Types
                          </NavLink>
                          <NavLink
                            to="/sym"
                            onClick={closeMobileMenu}
                            className="block px-4 py-2 text-sm text-brand-orange hover:bg-brand-orange/5 font-black transition-colors"
                          >
                            ✦ All SYM Models
                          </NavLink>
                          {types.map(type => (
                            <NavLink
                              key={type}
                              to={`/inventory?type=${type}`}
                              onClick={closeMobileMenu}
                              className="block px-4 py-2 text-sm text-gray-600 hover:text-brand-orange font-medium transition-colors"
                            >
                              {type}
                            </NavLink>
                          ))}
                        </div>
                      )}
                    </div>
                  ) : (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={closeMobileMenu}
                      className={({ isActive }) =>
                        `block px-6 py-2.5 font-bold text-lg transition-all duration-300 border-s-4 font-heading tracking-wide ${isActive
                          ? 'text-brand-orange bg-brand-orange/5 border-brand-orange'
                          : 'text-gray-700 hover:text-brand-orange hover:bg-gray-50 border-transparent'
                        }`
                      }
                    >
                      {item.label}
                    </NavLink>
                  )
                ))}
              </div>

              {/* Contact Information */}
              <div className="border-t border-gray-200 pt-8 space-y-8 flex-shrink-0">
                <div className="text-gray-500 text-sm font-medium uppercase tracking-wider mb-6">{t('nav.getInTouch')}</div>

                <a href="tel:+96176666686" className="flex items-center gap-4 text-gray-800 hover:text-brand-orange transition-all duration-300 group w-full text-left p-3 hover:bg-gray-50 rounded-lg" onClick={closeMobileMenu}>
                  <div className="w-11 h-11 bg-white border-2 border-brand-orange text-brand-orange flex items-center justify-center group-hover:bg-brand-orange group-hover:text-white transition-all duration-300 rounded-lg shrink-0">
                    <Phone className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-bold text-base">{t('nav.callUs')}</div>
                    <div className="text-xs text-black/80 group-hover:text-gray-500">+961 76 666 686</div>
                  </div>
                </a>

                <button onClick={() => { window.open(`https://wa.me/96176666686?text=${encodeURIComponent("Hi! I'm interested in your automotive.")}`, '_blank'); closeMobileMenu(); }} className="flex items-center gap-4 text-gray-800 hover:text-green-600 transition-all duration-300 group w-full text-left p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-11 h-11 bg-white border-2 border-green-500 text-green-600 flex items-center justify-center group-hover:bg-green-500 group-hover:text-white transition-all duration-300 rounded-lg shrink-0">
                    <svg className="h-5 w-5 text-current" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.787" /></svg>
                  </div>
                  <div>
                    <div className="font-bold text-base">{t('nav.whatsappChat')}</div>
                    <div className="text-xs text-black/80 group-hover:text-gray-500">{t('nav.messageInstantly')}</div>
                  </div>
                </button>

                <a href="https://www.instagram.com/akkadtrading_lebanon/?hl=en" target="_blank" rel="noopener noreferrer" onClick={closeMobileMenu} className="flex items-center gap-4 text-gray-800 hover:text-red-600 transition-all duration-300 group w-full text-left p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-11 h-11 bg-white border-2 border-red-600 text-red-600 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-all duration-300 rounded-lg shrink-0">
                    <svg className="h-5 w-5 text-current" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><rect width="20" height="20" x="2" y="2" rx="5" ry="5" /><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" /><line x1="17.5" x2="17.51" y1="6.5" y2="6.5" /></svg>
                  </div>
                  <div>
                    <div className="font-bold text-base">@akkadtrading_lebanon</div>
                    <div className="text-xs text-black/80 group-hover:text-gray-500">Instagram</div>
                  </div>
                </a>

                <a href="https://www.facebook.com/SymMotorcycles/" target="_blank" rel="noopener noreferrer" onClick={closeMobileMenu} className="flex items-center gap-4 text-gray-800 hover:text-red-600 transition-all duration-300 group w-full text-left p-3 hover:bg-gray-50 rounded-lg">
                  <div className="w-11 h-11 bg-white border-2 border-red-600 text-red-600 flex items-center justify-center group-hover:bg-red-600 group-hover:text-white transition-all duration-300 rounded-lg shrink-0">
                    <svg className="h-5 w-5 text-current" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24"><path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" /></svg>
                  </div>
                  <div>
                    <div className="font-bold text-base">SYM Motorcycles</div>
                    <div className="text-xs text-black/80 group-hover:text-gray-500">Facebook</div>
                  </div>
                </a>
              </div>

              {/* Location */}
              <div className="border-t border-gray-200 pt-8 mt-auto flex-shrink-0 pb-8">
                <div className="text-gray-500 text-sm font-medium uppercase tracking-wider mb-6">{t('nav.visitShowroom')}</div>
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-white border-2 border-brand-orange text-brand-orange flex items-center justify-center rounded-lg flex-shrink-0">
                      <svg className="h-6 w-6 text-current" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                    </div>
                    <div className="text-left">
                      <div className="font-bold text-gray-900 text-lg mb-2">Mitein Street, Tripoli</div>
                      <div className="text-gray-600 text-sm mb-3">Premium automotive showroom</div>
                      <div className="space-y-1 text-sm text-gray-500">
                        <div>{t('nav.hours.monFri')}</div>
                        <div>{t('nav.hours.saturday')}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;