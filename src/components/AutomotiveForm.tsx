import { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import type { AutomotiveItem } from '../lib/types';
import CustomSelect from './CustomSelect';

interface AutomotiveFormProps {
  automotive?: AutomotiveItem | null;
  onSubmit: (data: Omit<AutomotiveItem, 'id' | 'created_at' | 'updated_at'>) => Promise<void>;
  onCancel: () => void;
}

export const AutomotiveForm = ({ automotive, onSubmit, onCancel }: AutomotiveFormProps) => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    model: automotive?.model || '',
    brand: automotive?.brand || '',
    year: automotive?.year || new Date().getFullYear(),
    engine: automotive?.engine || '',
    description: automotive?.description || '',
    primary_image: automotive?.primary_image || '',
    availability: automotive?.availability || 'In Stock',
    mileage: automotive?.mileage || 0,
    price: automotive?.price || 0,
    show_price: automotive?.show_price ?? false,
    badge: automotive?.badge || '',
    style: automotive?.style || '',
  });

  const [subImages, setSubImages] = useState<string[]>(
    Array.isArray(automotive?.sub_images) ? automotive.sub_images : []
  );

  const [newSubImage, setNewSubImage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await onSubmit({
        ...formData,
        sub_images: subImages,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save automotive');
    } finally {
      setLoading(false);
    }
  };

  const addSubImage = () => {
    if (newSubImage.trim()) {
      setSubImages([...subImages, newSubImage.trim()]);
      setNewSubImage('');
    }
  };

  const removeSubImage = (index: number) => {
    setSubImages(subImages.filter((_, i) => i !== index));
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">
          {automotive ? 'Edit Automotive' : 'Add New Automotive'}
        </h2>
        <button
          onClick={onCancel}
          className="text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {error && (
        <div className="mb-4 bg-red-50 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6 text-brand-orange">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Model *</label>
            <input
              type="text"
              value={formData.model}
              onChange={(e) => setFormData({ ...formData, model: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Brand *</label>
            <input
              type="text"
              value={formData.brand}
              onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Year *</label>
            <input
              type="number"
              value={formData.year}
              onChange={(e) => setFormData({ ...formData, year: parseInt(e.target.value) })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Engine *</label>
            <input
              type="text"
              value={formData.engine}
              onChange={(e) => setFormData({ ...formData, engine: e.target.value })}
              placeholder="e.g., 1200cc V-Twin"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Style / Type</label>
            <select
              value={formData.style}
              onChange={(e) => setFormData({ ...formData, style: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent bg-white"
            >
              <option value="">Select Style/Type</option>
              <option value="Adventure/Offroad">Adventure / Offroad</option>
              <option value="Cruiser">Cruiser</option>
              <option value="Dirtbike/Motocross">Dirtbike / Motocross</option>
              <option value="Scooter">Scooter</option>
              <option value="Maxi-Scooter">Maxi-Scooter</option>
              <option value="Sports">Sports</option>
              <option value="Standard/Naked">Standard / Naked</option>
              <option value="Touring">Touring</option>
              <option value="Cafe Racer">Cafe Racer</option>
              <option value="Other">Other</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Availability *</label>
            <CustomSelect
              value={formData.availability}
              onChange={(val) => setFormData({ ...formData, availability: val })}
              variant="light"
              className="w-full"
              options={[
                { value: 'In Stock', label: 'In Stock' },
                { value: 'Pre-Order', label: 'Pre-Order' },
                { value: 'Out of Stock', label: 'Out of Stock' },
                { value: 'Coming Soon', label: 'Coming Soon' },
              ]}
            />
          </div>
        </div>

        <div className="border-t border-gray-200 pt-6">
          <h3 className="text-lg font-semibold mb-4 text-gray-900">Inventory Details</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Mileage (km)</label>
              <input
                type="number"
                value={formData.mileage}
                onChange={(e) => setFormData({ ...formData, mileage: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Listing Price ($)</label>
              <input
                type="number"
                value={formData.price}
                onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Special Tag</label>
              <select
                value={formData.badge || ''}
                onChange={(e) => setFormData({ ...formData, badge: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent bg-white"
              >
                <option value="">None</option>
                <option value="Limited Edition">Limited Edition</option>
                <option value="Vintage">Vintage</option>
              </select>
            </div>
            <div className="flex items-center gap-3 mt-4 md:mt-0">
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.show_price}
                  onChange={(e) => setFormData({ ...formData, show_price: e.target.checked })}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-red-600 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-red-600"></div>
                <span className="ml-3 text-sm font-medium text-gray-700">Show Price on Website</span>
              </label>
            </div>
          </div>
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Description *</label>
          <textarea
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            rows={4}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Primary Image (Base64 or URL) *</label>
          <input
            type="text"
            value={formData.primary_image}
            onChange={(e) => setFormData({ ...formData, primary_image: e.target.value })}
            placeholder="paste image text here"
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">Additional Images</label>
          <div className="flex gap-2 mb-2">
            <input
              type="text"
              value={newSubImage}
              onChange={(e) => setNewSubImage(e.target.value)}
              placeholder="paste sub-image text here"
              className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-red-600 focus:border-transparent"
            />
            <button
              type="button"
              onClick={addSubImage}
              className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 transition-colors"
            >
              <Plus className="h-5 w-5" />
            </button>
          </div>
          <div className="space-y-2">
            {subImages.map((img, index) => (
              <div key={index} className="flex items-center gap-2 bg-gray-50 px-3 py-2 rounded">
                <span className="flex-1 text-sm text-gray-700 truncate">{img.substring(0, 50)}...</span>
                <button
                  type="button"
                  onClick={() => removeSubImage(index)}
                  className="text-red-600 hover:text-red-700"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex gap-4 pt-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-red-600 text-white font-semibold py-3 rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Saving...' : automotive ? 'Update Automotive' : 'Add Automotive'}
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default AutomotiveForm;
