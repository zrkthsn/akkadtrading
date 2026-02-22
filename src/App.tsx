import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation, Link } from 'react-router-dom';
import { Instagram } from 'lucide-react';
import { Analytics } from '@vercel/analytics/react';
import { HelmetProvider } from 'react-helmet-async';
import { AuthProvider } from './contexts/AuthContext';
import Navigation from './components/Navigation';
import HomePage from './pages/HomePage';
import InventoryPage from './pages/InventoryPage';
import BrandPage from './pages/BrandPage';
import AboutPage from './pages/AboutPage';
import ContactPage from './pages/ContactPage';
import AutomotiveDetailsPage from './pages/AutomotiveDetailsPage';
import AccessoriesPage from './pages/AccessoriesPage';
import AccessoryDetailsPage from './pages/AccessoryDetailsPage';
import PartsPage from './pages/PartsPage';
import PartDetailsPage from './pages/PartDetailsPage';
import { AdminLoginPage } from './pages/AdminLoginPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminLeadsPage } from './pages/AdminLeadsPage';

import { AIChatbot } from './components/AIChatbot';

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
    <HelmetProvider>
      <Router>
        <AuthProvider>
          <Analytics />
          <div className="min-h-screen bg-black text-white">
            <ScrollToTop />
            <Navigation />
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/inventory" element={<InventoryPage />} />
              <Route path="/inventory/brand/:brand" element={<BrandPage />} />
              <Route path="/inventory/:id" element={<AutomotiveDetailsPage />} />
              <Route path="/vehicle/:id" element={<AutomotiveDetailsPage />} />
              <Route path="/accessories" element={<AccessoriesPage />} />
              <Route path="/accessory/:id" element={<AccessoryDetailsPage />} />
              <Route path="/parts" element={<PartsPage />} />
              <Route path="/part/:id" element={<PartDetailsPage />} />
              <Route path="/about" element={<AboutPage />} />
              <Route path="/contact" element={<ContactPage />} />
              <Route path="/admin/login" element={<AdminLoginPage />} />
              <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
              <Route path="/admin/leads" element={<AdminLeadsPage />} />

            </Routes>

            {/* Footer */}
            <footer className="text-gray-900 py-16 px-6 bg-white border-t border-gray-100">
              <div className="max-w-7xl mx-auto">
                <div className="grid md:grid-cols-4 gap-12">
                  <div>
                    <div className="flex items-center space-x-3 mb-6">
                      <img
                        src="/logo.jpg"
                        alt="MANTASH AUTOMOTIVES logo"
                        className="w-12 h-12 object-contain mix-blend-multiply"
                      />
                      <div>
                        <h3 className="font-display text-xl font-bold text-black">MANTASH AUTOMOTIVES</h3>
                      </div>
                    </div>
                    <p className="text-black text-sm leading-relaxed">
                      Premium Automotive Import/Export Dealer in Lebanon
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold mb-6 text-black text-lg">Quick Links</h4>
                    <ul className="space-y-3 text-gray-600">
                      <li>
                        <Link to="/" className="hover:text-brand-orange transition-colors font-medium">
                          Home
                        </Link>
                      </li>
                      <li>
                        <Link to="/inventory" className="hover:text-brand-orange transition-colors font-medium">
                          Inventory
                        </Link>
                      </li>
                      <li>
                        <Link to="/accessories" className="hover:text-brand-orange transition-colors font-medium">
                          Accessories
                        </Link>
                      </li>
                      <li>
                        <Link to="/parts" className="hover:text-brand-orange transition-colors font-medium">
                          Parts
                        </Link>
                      </li>
                      <li>
                        <Link to="/about" className="hover:text-brand-orange transition-colors font-medium">
                          About
                        </Link>
                      </li>
                      <li>
                        <Link to="/contact" className="hover:text-brand-orange transition-colors font-medium">
                          Contact
                        </Link>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold mb-6 text-black text-lg">Contact</h4>
                    <ul className="space-y-3 text-gray-600">
                      <li>
                        <a
                          href="https://wa.me/96170994538"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 hover:text-brand-orange transition-colors group font-medium"
                        >
                          <svg className="h-5 w-5 group-hover:scale-110 transition-transform text-brand-orange" viewBox="0 0 24 24" fill="currentColor">
                            <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893A11.821 11.821 0 0020.885 3.787" />
                          </svg>
                          <span>+961 70 994 538</span>
                        </a>
                      </li>
                      <li>Haret Hreik, Beirut</li>
                      <li className="pt-2">
                        <a
                          href="https://www.instagram.com/mantash_motorcycles/"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center space-x-2 hover:text-brand-orange transition-colors group font-medium"
                        >
                          <Instagram className="h-5 w-5 group-hover:scale-110 transition-transform text-brand-orange" />
                          <span>@mantash_motorcycles</span>
                        </a>
                      </li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-bold mb-6 text-black text-lg">Hours</h4>
                    <ul className="space-y-2 text-gray-600 font-medium">
                      <li>Mon-Fri: 9AM-7PM</li>
                      <li>Saturday: 9AM-6PM</li>
                      <li>Sunday: 11AM-5PM</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-12 pt-8 text-center border-t border-gray-100">
                  <p className="text-gray-500 text-sm font-medium">&copy; 2026 MANTASH AUTOMOTIVES. All rights reserved. Premium automotive dealer in Lebanon.</p>
                </div>
              </div>
            </footer>

            {/* AI Chatbot Concierge */}
            <AIChatbot />
          </div>
        </AuthProvider>
      </Router>
    </HelmetProvider>
  );
}

export default App;