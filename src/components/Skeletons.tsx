import React from 'react';

export const ProductCardSkeleton: React.FC = () => (
  <div className="bg-white rounded-2xl border border-[#EFE9EC] overflow-hidden">
    <div className="aspect-[4/5] w-full skeleton" />
    <div className="p-4 space-y-2.5">
      <div className="h-3 w-1/3 rounded skeleton" />
      <div className="h-4 w-3/4 rounded skeleton" />
      <div className="h-4 w-1/2 rounded skeleton" />
      <div className="pt-1 flex gap-2">
        <div className="h-10 flex-1 rounded-full skeleton" />
        <div className="h-10 w-10 rounded-full skeleton" />
      </div>
    </div>
  </div>
);

export const CategoryRowSkeleton: React.FC = () => (
  <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-5">
    {Array.from({ length: 6 }).map((_, idx) => (
      <div key={idx} className="flex flex-col items-center gap-2.5">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full skeleton" />
        <div className="h-3.5 w-16 rounded skeleton" />
      </div>
    ))}
  </div>
);

export const ProductDetailSkeleton: React.FC = () => (
  <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 grid grid-cols-1 lg:grid-cols-2 gap-10">
    <div className="space-y-4">
      <div className="aspect-[4/5] w-full rounded-3xl skeleton" />
      <div className="grid grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="aspect-square rounded-2xl skeleton" />
        ))}
      </div>
    </div>
    <div className="space-y-5 py-2">
      <div className="h-4 w-28 rounded skeleton" />
      <div className="h-10 w-4/5 rounded skeleton" />
      <div className="h-8 w-40 rounded skeleton" />
      <div className="h-24 w-full rounded skeleton" />
      <div className="flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-11 w-14 rounded-xl skeleton" />
        ))}
      </div>
      <div className="h-13 w-full rounded-full skeleton" />
    </div>
  </div>
);
