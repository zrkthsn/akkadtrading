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
        className="group flex flex-col sm:flex-row gap-4 bg-white border border-gray-200 rounded-lg overflow-hidden card-hover transition-all duration-300 shadow-sm hover:shadow-md"
        style={{ animationDelay: `${index * 80}ms` }}
      >
        <div className="relative w-full sm:w-32 md:w-48 lg:w-56 h-32 md:h-40 flex-shrink-0 overflow-hidden bg-gray-50 border-r border-gray-100 flex items-center justify-center">
          <LazyImage
            id={vehicle.id}
            fetcher={automotiveService.fetchVehicleImage}
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          <div className="absolute top-2 left-2">
             <span className="bg-black/70 text-white px-1.5 py-0.5 rounded text-[8px] font-bold uppercase italic">{vehicle.year}</span>
          </div>
        </div>
        <div className="flex flex-col p-2 md:p-4 flex-1 min-w-0 justify-center">
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="text-brand-orange font-bold italic uppercase tracking-widest text-[8px] md:text-[9px] mb-0.5">
                {vehicle.brand}
              </div>
              <h3 className="text-base md:text-xl font-black italic uppercase mb-0.5 text-gray-900 leading-tight transition-colors group-hover:text-brand-orange">
                {vehicle.model}
              </h3>
              <p className="text-gray-500 text-[10px] md:text-xs line-clamp-1 mb-2">
                {vehicle.description || "Premium performance motorcycle."}
              </p>
            </div>
            
            {vehicle.price > 0 && (
              <div className="text-right">
                <div className="text-base md:text-lg font-black italic text-brand-orange">
                  ${vehicle.price.toLocaleString()}
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-1">
            <div className="flex items-center gap-1.5">
              <span className="text-[7px] md:text-[8px] uppercase font-bold text-gray-400">Eng</span>
              <span className="text-[9px] md:text-xs font-black italic uppercase text-gray-700">{vehicle.engine || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[7px] md:text-[8px] uppercase font-bold text-gray-400">Style</span>
              <span className="text-[9px] md:text-xs font-black italic uppercase text-gray-700">{vehicle.style || 'N/A'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="text-[7px] md:text-[8px] uppercase font-bold text-gray-400">Stat</span>
              <span className={`text-[9px] md:text-xs font-black italic uppercase ${vehicle.availability === 'available' ? 'text-green-600' : 'text-orange-600'}`}>
                {vehicle.availability}
              </span>
            </div>
          </div>
        </div>
        <div className="hidden lg:flex items-center justify-center px-4 border-l border-gray-50">
           <span className="text-brand-orange font-bold text-lg group-hover:translate-x-1 transition-transform">→</span>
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
      <div className="relative w-full aspect-[3/4] md:h-64 md:aspect-auto overflow-hidden bg-gray-50 flex items-center justify-center border-b border-gray-100">
        <LazyImage
            id={vehicle.id}
            fetcher={automotiveService.fetchVehicleImage}
            src={vehicle.primary_image}
            alt={vehicle.model}
            className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
      </div>

      <div className="px-3 py-3 md:px-4 md:py-4 flex flex-col flex-1 bg-white">
        <div className="mb-0 flex-1 flex flex-col justify-start">
          <div className="text-gray-400 font-bold italic uppercase tracking-wider text-[8px] md:text-xs mb-0.5 line-clamp-1">
            {vehicle.brand}
          </div>
          <h3 className="text-black font-black italic uppercase text-sm md:text-lg leading-tight mb-1 line-clamp-2 transition-colors group-hover:text-brand-orange">
            {vehicle.model}
          </h3>
          <p className="text-gray-500 text-[9px] md:text-xs line-clamp-2 mb-2 md:mb-4">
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
