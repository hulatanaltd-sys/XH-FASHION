import React from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { OrderTrackBox } from '../components/OrderTrackBox';

export const TrackOrderPage: React.FC = () => {
  const [params] = useSearchParams();
  const { language } = useStore();
  const initialQuery = params.get('q') || params.get('phone') || '';

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-6">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6E6067] hover:text-[var(--color-rose-deep)] transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>{language === 'bn' ? 'হোমে ফিরে যান' : 'Back to Home'}</span>
      </Link>

      <OrderTrackBox initialQuery={initialQuery} />
    </div>
  );
};
