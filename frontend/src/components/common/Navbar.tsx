import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Home,
  Sparkles,
  Calculator,
  Compass,
  PlusCircle,
  User as UserIcon,
  LogOut,
  Calendar,
  Heart,
  Menu,
  X,
  Building2,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

interface NavbarProps {
  onOpenAISearch: () => void;
  onOpenAIValuation: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenAISearch, onOpenAIValuation }) => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-tr from-brand-700 via-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md shadow-brand-500/20 group-hover:scale-105 transition-transform duration-200">
              <Building2 className="w-6 h-6" />
            </div>
            <div>
              <div className="font-serif text-2xl font-bold tracking-tight text-slate-900 group-hover:text-brand-600 transition-colors">
                Estate<span className="text-brand-600">Luxe</span>
              </div>
              <div className="text-[10px] uppercase tracking-widest text-slate-600 -mt-1 font-semibold">
                Premier Real Estate
              </div>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-1 lg:space-x-2">
            <Link
              to="/properties"
              className={`px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
                isActive('/properties')
                  ? 'bg-brand-50 text-brand-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
              }`}
            >
              <span className="flex items-center space-x-1.5">
                <Compass className="w-4 h-4" />
                <span>Explore Properties</span>
              </span>
            </Link>

            <Link
              to="/properties?priceType=sale"
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              Buy
            </Link>

            <Link
              to="/properties?priceType=rent"
              className="px-3 py-2 rounded-lg text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-50 transition-colors"
            >
              Rent
            </Link>

            {/* AI Tools Buttons */}
            <button
              onClick={onOpenAISearch}
              className="px-3.5 py-2 rounded-full text-sm font-medium bg-gradient-to-r from-amber-50 to-orange-50 text-amber-900 border border-amber-200 hover:border-amber-300 hover:shadow-sm transition-all flex items-center space-x-1.5"
            >
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              <span>AI Search</span>
            </button>

            <button
              onClick={onOpenAIValuation}
              className="px-3.5 py-2 rounded-full text-sm font-medium bg-brand-50 text-brand-700 border border-brand-100 hover:bg-brand-100 transition-all flex items-center space-x-1.5"
            >
              <Calculator className="w-4 h-4 text-brand-600" />
              <span>AI Valuation</span>
            </button>
          </nav>

          {/* User & Actions */}
          <div className="hidden md:flex items-center space-x-3">
            {user ? (
              <Link
                to="/add-property"
                className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 transition-colors flex items-center space-x-1.5 shadow-sm"
              >
                <PlusCircle className="w-4 h-4" />
                <span>List Property</span>
              </Link>
            ) : null}

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2.5 p-1.5 pl-2.5 rounded-full border border-slate-200 hover:border-slate-300 bg-white hover:bg-slate-50 transition-all"
                >
                  <span className="text-sm font-medium text-slate-700 hidden lg:inline max-w-[120px] truncate">
                    {user.name.split(' ')[0]}
                  </span>
                  <img
                    src={user.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                    alt={user.name}
                    className="w-8 h-8 rounded-full object-cover ring-2 ring-brand-500/20"
                  />
                </button>

                {dropdownOpen && (
                  <div
                    onMouseLeave={() => setDropdownOpen(false)}
                    className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in zoom-in-95 duration-150"
                  >
                    <div className="px-4 py-2.5 border-b border-slate-100">
                      <p className="text-xs font-semibold text-slate-600 uppercase tracking-wider">Signed in as</p>
                      <p className="text-sm font-bold text-slate-900 truncate">{user.name}</p>
                      <span className="inline-block px-2 py-0.5 mt-1 text-[11px] font-semibold bg-brand-50 text-brand-700 rounded-full capitalize">
                        {user.role}
                      </span>
                    </div>

                    <Link
                      to="/dashboard"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                    >
                      <UserIcon className="w-4 h-4" />
                      <span>My Dashboard</span>
                    </Link>

                    <Link
                      to="/dashboard?tab=bookings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>My Viewings</span>
                    </Link>

                    <Link
                      to="/dashboard?tab=favorites"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center space-x-2.5 px-4 py-2.5 text-sm text-slate-700 hover:bg-slate-50 hover:text-brand-600"
                    >
                      <Heart className="w-4 h-4" />
                      <span>Saved Homes ({user.favorites?.length || 0})</span>
                    </Link>

                    <div className="border-t border-slate-100 my-1"></div>

                    <button
                      onClick={() => {
                        logout();
                        setDropdownOpen(false);
                        navigate('/');
                      }}
                      className="w-full flex items-center space-x-2.5 px-4 py-2 text-sm text-rose-600 hover:bg-rose-50"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Log Out</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-xl text-sm font-semibold text-white bg-brand-600 hover:bg-brand-700 shadow-sm shadow-brand-500/20 transition-all"
                >
                  Join Free
                </Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="md:hidden flex items-center space-x-2">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-xl text-slate-600 hover:text-slate-900 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/properties"
            onClick={() => setMobileMenuOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-slate-800 hover:bg-slate-50"
          >
            Explore All Properties
          </Link>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAISearch();
            }}
            className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-base font-medium text-amber-700 bg-amber-50"
          >
            <Sparkles className="w-4 h-4 text-amber-500" />
            <span>AI Natural Search</span>
          </button>
          <button
            onClick={() => {
              setMobileMenuOpen(false);
              onOpenAIValuation();
            }}
            className="w-full flex items-center space-x-2 px-3 py-2 rounded-lg text-base font-medium text-brand-700 bg-brand-50"
          >
            <Calculator className="w-4 h-4 text-brand-600" />
            <span>AI Property Valuation</span>
          </button>

          {user ? (
            <div className="border-t border-slate-100 pt-3 space-y-2">
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2 text-base font-medium text-slate-700"
              >
                Dashboard
              </Link>
              <button
                onClick={() => {
                  logout();
                  setMobileMenuOpen(false);
                }}
                className="block w-full text-left px-3 py-2 text-base font-medium text-rose-600"
              >
                Log Out
              </button>
            </div>
          ) : (
            <div className="border-t border-slate-100 pt-3 grid grid-cols-2 gap-2">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 px-4 rounded-xl border border-slate-200 text-sm font-semibold"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="text-center py-2 px-4 rounded-xl bg-brand-600 text-white text-sm font-semibold"
              >
                Join Free
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
};
