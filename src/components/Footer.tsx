import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, ExternalLink } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { t } from '../i18n/translations';

export const Footer: React.FC = () => {
  const { language, settings } = useStore();

  return (
    <footer className="bg-white border-t border-[#EFE9EC] mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand About */}
          <div className="lg:col-span-2">
            <Link to="/" className="font-display text-3xl font-bold tracking-tight text-[#1F1A1D]">
              XH <span className="text-[#EC4899]">Fashion</span>
            </Link>
            <p className="mt-4 text-sm text-[#5E5258] leading-relaxed max-w-md">
              {t(language, 'aboutText')}
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-4 text-sm font-medium text-[#3B3136]">
              {settings.facebookUrl && (
                <a
                  href={settings.facebookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#DB2777] transition-colors"
                >
                  Facebook <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
              {settings.whatsappNumber && (
                <a
                  href={`https://wa.me/${settings.whatsappNumber.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#DB2777] transition-colors"
                >
                  WhatsApp <ExternalLink className="w-3.5 h-3.5" />
                </a>
              )}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold text-[#1F1A1D]">{t(language, 'quickLinks')}</h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#5E5258]">
              <li>
                <Link to="/shop" className="hover:text-[#DB2777] transition-colors">
                  {t(language, 'shop')}
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=new" className="hover:text-[#DB2777] transition-colors">
                  {t(language, 'newArrivals')}
                </Link>
              </li>
              <li>
                <Link to="/shop?filter=sale" className="hover:text-[#DB2777] transition-colors">
                  {t(language, 'sale')}
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="hover:text-[#DB2777] transition-colors">
                  {t(language, 'wishlist')}
                </Link>
              </li>
              <li>
                <Link to="/track-order" className="hover:text-[#DB2777] transition-colors">
                  {language === 'bn' ? 'অর্ডার চেক' : 'Track Order'}
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-[#DB2777] transition-colors">
                  {t(language, 'cart')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold text-[#1F1A1D]">{t(language, 'contactUs')}</h3>
            <ul className="mt-4 space-y-3 text-sm text-[#5E5258]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#EC4899] shrink-0 mt-0.5" />
                <span>{settings.contactAddress || 'Dhaka, Bangladesh'}</span>
              </li>
              {settings.contactPhone && (
                <li className="flex items-center gap-2.5">
                  <Phone className="w-4 h-4 text-[#EC4899] shrink-0" />
                  <a
                    href={`tel:${settings.contactPhone}`}
                    className="hover:text-[#DB2777] transition-colors tabular-nums"
                  >
                    {settings.contactPhone}
                  </a>
                </li>
              )}
              {settings.contactEmail && (
                <li className="flex items-center gap-2.5">
                  <Mail className="w-4 h-4 text-[#EC4899] shrink-0" />
                  <a
                    href={`mailto:${settings.contactEmail}`}
                    className="hover:text-[#DB2777] transition-colors break-all"
                  >
                    {settings.contactEmail}
                  </a>
                </li>
              )}
              <li className="pt-2">
                <Link
                  to="/admin"
                  className="text-xs font-medium text-[#8A7B82] hover:text-[#DB2777] transition-colors"
                >
                  {t(language, 'adminPortal')}
                </Link>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom copyright & mandatory attribution */}
      <div className="border-t border-[#F2ECEF] bg-[#FAFAFA]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#6E6067]">
          <p>© {new Date().getFullYear()} XH Fashion. All rights reserved.</p>
          <p className="font-medium text-[#4A4045]">Powered by Sumon</p>
        </div>
      </div>
    </footer>
  );
};
