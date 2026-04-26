import React from 'react';
import { Link } from 'react-router-dom';
import { type AutomotiveItem } from '../lib/supabase';
import { LazyImage } from './LazyImage';
import { automotiveService } from '../lib/supabase';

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
        className="group flex gap-4 bg-white border border-gray-200 rounded-lg overflow-hidden card-hover transition-all duration-300 shadow-sm hover:shadow-md"
        style={{ animationDelay: `${index * 80}ms` }}
      >
        <div className="relative w-32 md:w-48 flex-shrink-0 overflow-hidden bg-gray-50 border-r border-gray-100 flex items-center justify-center p-2">
          <LazyImage
            id={vehicle.id}
            fetcher={automotiveService.fetchVehicleImage}
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="w-full h-full object-cover rounded shadow-sm group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="flex flex-col py-4 pr-5 flex-1 min-w-0 justify-center">
          <div className="text-brand-orange font-semibold uppercase tracking-widest text-[10px] md:text-xs mb-1 line-clamp-1">
            {vehicle.brand}
          </div>
          <h3 className="text-base md:text-lg font-bold mb-1 text-gray-900 leading-tight line-clamp-2 transition-colors group-hover:text-brand-orange">
            {vehicle.model}
          </h3>
          <div className="flex items-center justify-between mt-auto pt-2">
            <span className="font-medium text-gray-700 bg-gray-100 px-2 py-0.5 rounded text-xs">{vehicle.year}</span>
          </div>
        </div>
      </Link>
    );
  }

  // Grid layout (matching the provided design)
  return (
    <Link
      to={`/vehicle/${vehicle.id}`}
      className="group card-hover transition-all duration-300 flex flex-col bg-white border border-gray-200 rounded-lg overflow-hidden shadow-sm hover:shadow-md"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative w-full aspect-[4/3] overflow-hidden bg-gray-50 border-b border-gray-100 flex items-center justify-center p-4">
        <LazyImage
            id={vehicle.id}
            fetcher={automotiveService.fetchVehicleImage}
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="w-full h-full object-cover rounded shadow-sm group-hover:scale-105 transition-transform duration-700"
          />
      </div>

      <div className="px-5 py-5 flex flex-col flex-1 bg-white">
        <div className="mb-0 flex-1 flex flex-col justify-start">
          <div className="text-brand-orange font-semibold uppercase tracking-widest text-[10px] md:text-xs mb-1.5 line-clamp-1">
            {vehicle.brand}
          </div>
          <h3 className="text-lg md:text-xl font-bold mb-2 text-gray-900 leading-snug line-clamp-2 transition-colors group-hover:text-brand-orange">
            {vehicle.model}
          </h3>
        </div>
        <div className="flex items-center justify-between mt-auto pt-4 border-t border-gray-50">
          <span className="font-medium text-gray-700 bg-gray-100 px-2.5 py-1 rounded text-xs">{vehicle.year}</span>
          <span className="text-brand-orange text-xs font-semibold group-hover:translate-x-1 transition-transform">Details →</span>
        </div>
      </div>
    </Link>
  );
};

export default VehicleCard;
