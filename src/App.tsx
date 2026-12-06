/** Deployment trigger: manual PR for Vercel synchronization */
import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Link, Navigate } from 'react-router-dom';
import { Instagram, Facebook } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './contexts/AuthContext';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import { Toaster } from 'react-hot-toast';
import Navigation from './components/Navigation';

// Lazy load pages for performance
const HomePage = React.lazy(() => import('./pages/HomePage'));
const InventoryPage = React.lazy(() => import('./pages/InventoryPage'));
const BrandPage = React.lazy(() => import('./pages/BrandPage'));
const AboutPage = React.lazy(() => import('./pages/AboutPage'));
const ContactPage = React.lazy(() => import('./pages/ContactPage'));
const DistributorPage = React.lazy(() => import('./pages/DistributorPage'));
const AutomotiveDetailsPage = React.lazy(() => import('./pages/AutomotiveDetailsPage'));
const AdminLoginPage = React.lazy(() => import('./pages/AdminLoginPage').then(m => ({ default: m.AdminLoginPage })));
const AdminDashboardPage = React.lazy(() => import('./pages/AdminDashboardPage').then(m => ({ default: m.AdminDashboardPage })));
const AdminLeadsPage = React.lazy(() => import('./pages/AdminLeadsPage').then(m => ({ default: m.AdminLeadsPage })));
const SymPage = React.lazy(() => import('./pages/SymPage'));
const SymModelPage = React.lazy(() => import('./pages/SymModelPage'));
const ShexPage = React.lazy(() => import('./pages/ShexPage'));
const AkkadPage = React.lazy(() => import('./pages/AkkadPage'));
const AkkadModelPage = React.lazy(() => import('./pages/AkkadModelPage'));

import { AIChatbot } from './components/AIChatbot';
import { ErrorBoundary } from './components/ErrorBoundary';
import LoadingLogo from './components/LoadingLogo';

// Component to handle scroll to top on route change
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();

  React.useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
};

function App() {
  return (
    <ErrorBoundary>
      <HelmetProvider>
        <Router>
          <AuthProvider>
            <LanguageProvider>
              <Analytics />
              <Toaster position="top-right" />
              <ScrollToTop />
              <React.Suspense fallback={
                <div className="min-h-screen flex items-center justify-center bg-white">
                  <LoadingLogo size="large" />
                </div>
              }>
                <Routes>
                  <Route path="/*" element={
                    <div className="min-h-screen bg-black text-white">
                      <Navigation />
                      <React.Suspense fallback={
                        <div className="min-h-screen flex items-center justify-center bg-white">
                          <LoadingLogo size="large" />
                        </div>
                      }>
                        <Routes>
                          <Route path="/" element={<HomePage />} />
                          <Route path="sym" element={<SymPage />} />
                          <Route path="sym/shex-125" element={<ShexPage />} />
                          <Route path="sym/:slug" element={<SymModelPage />} />
                          <Route path="shex" element={<Navigate to="/sym/shex-125" replace />} />
                          <Route path="akkad" element={<AkkadPage />} />
                          <Route path="akkad/:slug" element={<AkkadModelPage />} />
                          <Route path="inventory" element={<InventoryPage />} />
                          <Route path="inventory/brand/:brand" element={<BrandPage />} />
                          <Route path="inventory/:id" element={<AutomotiveDetailsPage />} />
                          <Route path="vehicle/:id" element={<AutomotiveDetailsPage />} />
                          <Route path="about" element={<AboutPage />} />
                          <Route path="distributor" element={<DistributorPage />} />
                          <Route path="contact" element={<ContactPage />} />
                          <Route path="admin/login" element={<AdminLoginPage />} />
                          <Route path="admin/dashboard" element={<AdminDashboardPage />} />
                          <Route path="admin/leads" element={<AdminLeadsPage />} />
                          <Route path="*" element={<Navigate to="/" replace />} />
                        </Routes>
                      </React.Suspense>

                      {/* Footer */}
                      <FooterContent />

                      {/* AI Chatbot Concierge */}
                      <AIChatbot />
                    </div>
                  } />
                </Routes>
              </React.Suspense>
            </LanguageProvider>
          </AuthProvider>
        </Router>
      </HelmetProvider>
    </ErrorBoundary>
  );
}

const FooterContent: React.FC = () => {
  const { t } = useLanguage();
  return (
    <footer className="text-gray-900 py-10 md:py-16 px-6 bg-white border-t border-gray-100">
      <div className="max-w-7xl mx-auto">
        <div className="grid md:grid-cols-4 gap-8 md:gap-12">
          <div>
            <div className="flex items-center space-x-3 mb-4 md:mb-6">
              <img src="/logo.jpg" alt="AKKAD TRADING logo" className="w-10 h-10 md:w-12 md:h-12 object-contain mix-blend-multiply" />
              <div>
                <h3 className="font-display text-lg md:text-xl font-bold text-black">AKKAD TRADING</h3>
              </div>
            </div>
            <p className="text-black text-xs md:text-sm leading-relaxed">{t('footer.description')}</p>
          </div>

          <div>
            <h4 className="font-bold mb-4 md:mb-6 text-black text-base md:text-lg">{t('footer.quickLinks')}</h4>
            <ul className="space-y-2 md:space-y-3 text-gray-600 text-sm md:text-base">
              {(['home', 'sym', 'akkad', 'inventory', 'distributor', 'about', 'contact'] as const).map(key => (
                <li key={key}><Link to={key === 'home' ? '/' : `/${key}`} className="hover:text-brand-orange transition-colors font-medium">{key === 'sym' ? 'SYM' : key === 'akkad' ? 'Akkad Brand' : key === 'inventory' ? 'All Brands' : key === 'distributor' ? 'Become a Distributor' : t(`nav.${key}` as Parameters<typeof t>[0])}</Link></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 md:mb-6 text-black text-base md:text-lg">{t('footer.contact')}</h4>
            <ul className="space-y-2 md:space-y-3 text-gray-600 text-sm md:text-base">
              <li>
                <a href="https://wa.me/96176666686" target="_blank" rel="noopener noreferrer" className="inline-flex items-center space-x-2 hover:text-brand-orange transition-colors group font-medium text-sm md:text-base">
                  <svg className="h-4 w-4 md:h-5 md:w-5 group-hover:scale-110 transition-transform text-brand-orange" viewBox="0 0 24 24" fill="currentColor"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.787" /></svg>
                  <span>+961 76 666 686</span>
                </a>
              </li>
              <li className="text-sm md:text-base">Mitein Street, Tripoli</li>
              <li className="pt-1 text-sm md:text-base">
                <a href="https://www.instagram.com/akkadtrading_lebanon/?hl=en" target="_blank" rel="noopener noreferrer" className="inline-flex items-center space-x-2 hover:text-brand-orange transition-colors group font-medium">
                  <Instagram className="h-4 w-4 md:h-5 md:w-5 group-hover:scale-110 transition-transform text-brand-orange" />
                  <span>@akkadtrading_lebanon</span>
                </a>
              </li>
              <li className="text-sm md:text-base">
                <a href="https://www.facebook.com/SymMotorcycles/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center space-x-2 hover:text-brand-orange transition-colors group font-medium">
                  <Facebook className="h-4 w-4 md:h-5 md:w-5 group-hover:scale-110 transition-transform text-brand-orange" />
                  <span>SYM Motorcycles</span>
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-bold mb-4 md:mb-6 text-black text-base md:text-lg">{t('footer.hours')}</h4>
            <ul className="space-y-1 md:space-y-2 text-gray-600 font-medium text-xs md:text-base">
              <li>{t('nav.hours.monFri')}</li>
              <li>{t('nav.hours.saturday')}</li>
            </ul>
          </div>
        </div>

        <div className="mt-12 pt-8 text-center border-t border-gray-100">
          <p className="text-gray-500 text-sm font-medium">{t('footer.copyright')}</p>
        </div>
      </div>
    </footer>
  );
};

export default App;