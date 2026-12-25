import React from 'react';
import { Building2, Mail, Phone, MapPin, Heart, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-slate-900 text-slate-300 pt-16 pb-12 border-t border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand Col */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center text-white shadow-md">
                <Building2 className="w-6 h-6" />
              </div>
              <span className="font-serif text-2xl font-bold text-white tracking-tight">
                Estate<span className="text-brand-400">Luxe</span>
              </span>
            </div>
            <p className="text-sm text-slate-400 max-w-sm leading-relaxed">
              Full-Stack modern real estate discovery, automated viewing scheduling, verified agent network, and AI-powered property valuation engine.
            </p>
            <div className="flex items-center space-x-4 pt-2">
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Verified Listings</span>
              </span>
              <span className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-brand-500/10 text-brand-400 border border-brand-500/20">
                <Sparkles className="w-3.5 h-3.5" />
                <span>AI Powered</span>
              </span>
            </div>
          </div>

          {/* Quick Links */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Explore</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li><Link to="/properties?priceType=sale" className="hover:text-white transition-colors">Homes for Sale</Link></li>
              <li><Link to="/properties?priceType=rent" className="hover:text-white transition-colors">Rental Residences</Link></li>
              <li><Link to="/properties?propertyType=villa" className="hover:text-white transition-colors">Luxury Villas</Link></li>
              <li><Link to="/properties?propertyType=penthouse" className="hover:text-white transition-colors">Penthouses</Link></li>
              <li><Link to="/properties?propertyType=commercial" className="hover:text-white transition-colors">Commercial Space</Link></li>
            </ul>
          </div>

          {/* Platform & Stack */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Tech Stack</h4>
            <ul className="space-y-2 text-sm text-slate-400">
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
                <span>React 18 & TypeScript</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span>Node.js & Express.js</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-green-500"></span>
                <span>MongoDB & Mongoose</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span>AI Matchmaker Engine</span>
              </li>
              <li className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-indigo-400"></span>
                <span>Tailwind CSS</span>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold uppercase tracking-wider text-white">Concierge</h4>
            <div className="space-y-2.5 text-sm text-slate-400">
              <p className="flex items-center space-x-2.5">
                <Phone className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>+1 (800) 555-LUXE</span>
              </p>
              <p className="flex items-center space-x-2.5">
                <Mail className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>concierge@estateluxe.com</span>
              </p>
              <p className="flex items-center space-x-2.5">
                <MapPin className="w-4 h-4 text-brand-400 flex-shrink-0" />
                <span>Beverly Hills, CA & New York, NY</span>
              </p>
            </div>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-400 space-y-4 sm:space-y-0">
          <p>© {new Date().getFullYear()} EstateLuxe Platform. Built with React, TypeScript, Node.js, Express & MongoDB.</p>
          <p className="flex items-center space-x-1">
            <span>Crafted with</span>
            <Heart className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
            <span>for premier property discovery</span>
          </p>
        </div>
      </div>
    </footer>
  );
};
