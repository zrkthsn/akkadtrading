import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { automotiveService, type AutomotiveItem } from '../lib/supabase';
import { AutomotiveForm } from '../components/AutomotiveForm';
import { Plus, Edit, Trash2, LogOut, Eye } from 'lucide-react';

export const AdminDashboardPage = () => {
  const [automotive, setAutomotive] = useState<AutomotiveItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingAutomotiveItem, setEditingAutomotiveItem] = useState<AutomotiveItem | null>(null);
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!user) {
      navigate('/admin/login');
      return;
    }
    loadAutomotive();
  }, [user, navigate]);

  const loadAutomotive = async () => {
    try {
      setLoading(true);
      const data = await automotiveService.getAll();
      setAutomotive(data);
    } catch (error) {
      // Error is handled by UI state if needed
    } finally {
      setLoading(false);
    }
  };

  const handleAddNew = () => {
    setEditingAutomotiveItem(null);
    setShowForm(true);
  };

  const handleEdit = (automotive: AutomotiveItem) => {
    setEditingAutomotiveItem(automotive);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this automotive?')) return;

    try {
      await automotiveService.delete(id);
      await loadAutomotive();
    } catch (error) {
      alert('Failed to delete automotive');
    }
  };

  const handleFormSubmit = async (data: Omit<AutomotiveItem, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      if (editingAutomotiveItem) {
        await automotiveService.update(editingAutomotiveItem.id, data);
      } else {
        await automotiveService.create(data);
      }
      setShowForm(false);
      setEditingAutomotiveItem(null);
      await loadAutomotive();
    } catch (error) {
      throw error;
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/admin/login');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-xl text-gray-600">Loading...</div>
      </div>
    );
  }

  if (showForm) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <AutomotiveForm
            automotive={editingAutomotiveItem}
            onSubmit={handleFormSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingAutomotiveItem(null);
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Inventory Management</h1>
              <p className="text-gray-600 mt-1">Manage your automotive inventory</p>
            </div>
            <div className="flex gap-4">
              <button
                onClick={() => navigate('/admin/leads')}
                className="flex items-center gap-2 bg-brand-orange text-white px-6 py-3 rounded-lg hover:bg-brand-orange transition-colors"
              >
                <Eye className="h-5 w-5" />
                View Leads
              </button>
              <button

                onClick={handleAddNew}
                className="flex items-center gap-2 bg-red-600 text-white px-6 py-3 rounded-lg hover:bg-red-700 transition-colors"
              >
                <Plus className="h-5 w-5" />
                Add New AutomotiveItem
              </button>
              <button
                onClick={handleSignOut}
                className="flex items-center gap-2 bg-gray-200 text-gray-700 px-6 py-3 rounded-lg hover:bg-gray-300 transition-colors"
              >
                <LogOut className="h-5 w-5" />
                Sign Out
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {automotive.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <p className="text-gray-500 text-lg">No automotive in inventory</p>
            <button
              onClick={handleAddNew}
              className="mt-4 text-red-600 hover:text-red-700 font-medium"
            >
              Add your first automotive
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {automotive.map((automotive) => (
              <div key={automotive.id} className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow">
                <div className="relative h-48 bg-gray-200 rounded-t-lg overflow-hidden">
                  <img
                    src={automotive.primary_image}
                    alt={automotive.model}
                    className="w-full h-full object-cover"
                  />
                  {automotive.is_featured && (
                    <div className="absolute top-2 right-2 bg-yellow-500 text-white px-2 py-1 rounded text-xs font-semibold">
                      Featured
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="text-xl font-bold text-gray-900">{automotive.model}</h3>
                  <p className="text-gray-600">{automotive.brand} - {automotive.year}</p>
                  <p className="text-sm text-gray-500 mt-1">{automotive.style}</p>
                  <p className="text-sm text-gray-500">{automotive.engine}</p>
                  <div className="mt-2">
                    <span className={`inline-block px-2 py-1 text-xs rounded ${automotive.availability === 'In Stock'
                      ? 'bg-green-100 text-green-800'
                      : automotive.availability === 'Pre-Order'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-gray-100 text-gray-800'
                      }`}>
                      {automotive.availability}
                    </span>
                  </div>
                  <div className="flex gap-2 mt-4">
                    <button
                      onClick={() => navigate(`/inventory/${automotive.id}`)}
                      className="flex-1 flex items-center justify-center gap-2 bg-gray-100 text-gray-700 py-2 rounded-lg hover:bg-gray-200 transition-colors"
                    >
                      <Eye className="h-4 w-4" />
                      View
                    </button>
                    <button
                      onClick={() => handleEdit(automotive)}
                      className="flex-1 flex items-center justify-center gap-2 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition-colors"
                    >
                      <Edit className="h-4 w-4" />
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(automotive.id)}
                      className="flex-1 flex items-center justify-center gap-2 bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 transition-colors"
                    >
                      <Trash2 className="h-4 w-4" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
