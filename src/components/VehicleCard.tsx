import React from 'react';
import { Link } from 'react-router-dom';
import { type AutomotiveItem } from '../lib/supabase';

interface VehicleCardProps {
  vehicle: AutomotiveItem;
  index: number;
  layout?: 'grid' | 'list'; // list could be used for the single-column view
}

const VehicleCard: React.FC<VehicleCardProps> = ({ vehicle, index, layout = 'grid' }) => {
  if (layout === 'list') {
    return (
      <Link
        to={`/vehicle/${vehicle.id}`}
        className="group flex gap-4 bg-white border border-gray-200 rounded-sm overflow-hidden card-hover transition-all duration-300"
        style={{ animationDelay: `${index * 80}ms` }}
      >
        <div className="relative w-32 md:w-48 flex-shrink-0 overflow-hidden bg-gray-100 border-r border-gray-100">
          <div className="absolute top-2 right-2 bg-brand-orange text-white px-2 py-0.5 font-heading italic font-extrabold tracking-widest text-[8px] z-10 skew-x-[-10deg] uppercase shadow-sm">
            <span className="block skew-x-[10deg]">{vehicle.brand}</span>
          </div>

          <img
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
          />
        </div>
        <div className="flex flex-col py-3 pr-4 flex-1 min-w-0 justify-center">
          <div className="text-gray-400 font-heading italic font-bold uppercase tracking-widest text-[10px] md:text-xs mb-1">
            {vehicle.brand}
          </div>
          <h3 className="text-lg md:text-xl font-heading font-black italic mb-1 text-gray-900 uppercase leading-none line-clamp-2">
            {vehicle.model}
          </h3>
          <div className="flex items-center justify-between mt-2">
            <span className="font-heading italic font-black text-lg text-gray-900">{vehicle.year}</span>
          </div>
        </div>
      </Link>
    );
  }

  // Grid layout (matching the provided design)
  return (
    <Link
      to={`/vehicle/${vehicle.id}`}
      className="group card-hover transition-all duration-300 flex flex-col bg-white border border-gray-200 rounded-sm overflow-hidden"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-100 border-b border-gray-100">
        <div className="absolute top-3 right-3 bg-brand-orange text-white px-3 py-1 font-heading italic font-extrabold tracking-widest text-[10px] md:text-xs z-10 skew-x-[-10deg] uppercase shadow-md">
          <span className="block skew-x-[10deg]">{vehicle.brand}</span>
        </div>

        <img
          src={vehicle.primary_image}
          alt={vehicle.model}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />
      </div>

      <div className="px-4 py-4 md:px-5 md:py-5 flex flex-col flex-1 bg-white">
        <div className="mb-0 flex-1 flex flex-col justify-start">
          <div className="text-gray-400 font-heading italic font-bold uppercase tracking-widest text-xs md:text-sm mb-1 line-clamp-1">
            {vehicle.brand}
          </div>
          <h3 className="text-xl md:text-2xl font-heading font-black italic mb-1 text-gray-900 uppercase leading-tight line-clamp-2">
            {vehicle.model}
          </h3>
        </div>
        <div className="flex items-center justify-between mt-4 md:mt-5 pt-1">
          <span className="font-heading italic font-black text-xl md:text-2xl text-gray-900">{vehicle.year}</span>
        </div>
      </div>
    </Link>
  );
};

export default VehicleCard;
