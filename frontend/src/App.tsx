import React, { useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Navbar } from './components/common/Navbar';
import { Footer } from './components/common/Footer';
import { HomePage } from './pages/HomePage';
import { PropertiesPage } from './pages/PropertiesPage';
import { PropertyDetailPage } from './pages/PropertyDetailPage';
import { DashboardPage } from './pages/DashboardPage';
import { AddEditPropertyPage } from './pages/AddEditPropertyPage';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { BookingModal } from './components/property/BookingModal';
import { AISmartSearchModal } from './components/ai/AISmartSearchModal';
import { AIValuationModal } from './components/ai/AIValuationModal';
import { Property } from './types';

export const App: React.FC = () => {
  // Global Modals State
  const [bookingProperty, setBookingProperty] = useState<Property | null>(null);
  const [isBookingOpen, setIsBookingOpen] = useState(false);
  const [isAISearchOpen, setIsAISearchOpen] = useState(false);
  const [isAIValuationOpen, setIsAIValuationOpen] = useState(false);

  const handleOpenBooking = (property: Property) => {
    setBookingProperty(property);
    setIsBookingOpen(true);
  };

  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="min-h-screen flex flex-col bg-slate-50 selection:bg-brand-500 selection:text-white">
          <Navbar
            onOpenAISearch={() => setIsAISearchOpen(true)}
            onOpenAIValuation={() => setIsAIValuationOpen(true)}
          />

          <main className="flex-1">
            <Routes>
              <Route
                path="/"
                element={
                  <HomePage
                    onOpenAISearch={() => setIsAISearchOpen(true)}
                    onOpenAIValuation={() => setIsAIValuationOpen(true)}
                    onBookProperty={handleOpenBooking}
                  />
                }
              />
              <Route
                path="/properties"
                element={
                  <PropertiesPage
                    onBookProperty={handleOpenBooking}
                    onOpenAISearch={() => setIsAISearchOpen(true)}
                  />
                }
              />
              <Route
                path="/properties/:id"
                element={<PropertyDetailPage onBookProperty={handleOpenBooking} />}
              />
              <Route
                path="/dashboard"
                element={<DashboardPage onBookProperty={handleOpenBooking} />}
              />
              <Route path="/add-property" element={<AddEditPropertyPage />} />
              <Route path="/edit-property/:id" element={<AddEditPropertyPage />} />
              <Route path="/login" element={<LoginPage />} />
              <Route path="/register" element={<RegisterPage />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>

          <Footer />

          {/* Global Modals */}
          <BookingModal
            property={bookingProperty}
            isOpen={isBookingOpen}
            onClose={() => {
              setIsBookingOpen(false);
              setBookingProperty(null);
            }}
          />

          <AISmartSearchModal
            isOpen={isAISearchOpen}
            onClose={() => setIsAISearchOpen(false)}
            onBookProperty={handleOpenBooking}
          />

          <AIValuationModal
            isOpen={isAIValuationOpen}
            onClose={() => setIsAIValuationOpen(false)}
          />
        </div>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
