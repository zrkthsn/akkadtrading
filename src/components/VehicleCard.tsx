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
            className="w-full h-full object-cover md:object-contain rounded shadow-sm group-hover:scale-105 transition-transform duration-500"
          />
        </div>
        <div className="flex flex-col py-4 pr-5 flex-1 min-w-0 justify-center">
          <div className="text-brand-orange font-semibold uppercase tracking-widest text-[10px] md:text-xs mb-1 line-clamp-1">
            {vehicle.brand}
          </div>
          <h3 className="text-base md:text-lg font-bold mb-1 text-gray-900 leading-tight line-clamp-2 transition-colors group-hover:text-brand-orange">
            {vehicle.model}
          </h3>
          <p className="text-gray-500 text-[10px] md:text-xs line-clamp-1 mb-2">
            {vehicle.description}
          </p>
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
      className="group card-hover transition-all duration-300 flex flex-col bg-white border border-gray-200 rounded overflow-hidden shadow-sm hover:shadow-md"
      style={{ animationDelay: `${index * 80}ms` }}
    >
      <div className="relative w-full aspect-[4/3] sm:aspect-[3/2] md:h-64 md:aspect-auto overflow-hidden bg-gray-50 flex items-center justify-center border-b border-gray-100">
        <LazyImage
            id={vehicle.id}
            fetcher={automotiveService.fetchVehicleImage}
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="w-full h-full object-contain p-4 transition-transform duration-700 group-hover:scale-105"
          />
      </div>

      <div className="px-4 py-4 flex flex-col flex-1 bg-white">
        <div className="mb-0 flex-1 flex flex-col justify-start">
          <div className="text-gray-500 font-bold italic uppercase tracking-wider text-[10px] md:text-xs mb-0.5 line-clamp-1">
            {vehicle.brand}
          </div>
          <h3 className="text-black font-black italic uppercase text-base md:text-lg leading-tight mb-2 line-clamp-2 transition-colors group-hover:text-brand-orange">
            {vehicle.model}
          </h3>
          <p className="text-gray-500 text-[10px] md:text-xs line-clamp-2 mb-4">
            {vehicle.description}
          </p>
        </div>
        <div className="flex items-center justify-between mt-auto">
          <span className="text-black font-bold italic text-sm md:text-base">{vehicle.year}</span>
          <span className="text-brand-orange font-bold text-lg group-hover:translate-x-1 transition-transform">→</span>
        </div>
      </div>
    </Link>
  );
};

export default VehicleCard;
