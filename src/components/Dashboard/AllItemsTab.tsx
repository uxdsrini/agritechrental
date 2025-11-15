import { useState, useEffect } from 'react';
import { Vendor, Item } from '../../types';
import { getVendors } from '../../services/vendorService';
import { getItems, createItem, updateItem, softDeleteItem } from '../../services/itemService';
import { uploadItemImages } from '../../services/storageService';
import { Package, MapPin, Store, Plus, X, Upload, Edit2, Trash2 } from 'lucide-react';

export default function AllItemsTab() {
  const [allItems, setAllItems] = useState<(Item & { vendorName: string })[]>([]);
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterAvailability, setFilterAvailability] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [selectedVendorId, setSelectedVendorId] = useState<string>('');
  const [editingItem, setEditingItem] = useState<(Item & { vendorName: string }) | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    pricePerDay: 0,
    available: true,
    description: '',
  });
  const [images, setImages] = useState<FileList | null>(null);
  const [imageUrl, setImageUrl] = useState<string>('');
  const [imageInputType, setImageInputType] = useState<'upload' | 'url'>('upload');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadAllItems();
  }, []);

  const loadAllItems = async () => {
    setLoading(true);
    try {
      const vendorsList = await getVendors(false);
      setVendors(vendorsList);
      
      const itemsPromises = vendorsList.map(async (vendor: Vendor) => {
        const items = await getItems(vendor.id, false);
        return items.map(item => ({
          ...item,
          vendorName: vendor.name,
        }));
      });

      const itemsArrays = await Promise.all(itemsPromises);
      const items = itemsArrays.flat();
      setAllItems(items);
    } catch (error) {
      console.error('Error loading items:', error);
      setAllItems([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEquipment = () => {
    if (vendors.length === 0) {
      alert('Please add at least one vendor first before adding equipment.');
      return;
    }
    setEditingItem(null);
    setSelectedVendorId(vendors[0].id);
    setFormData({
      name: '',
      category: '',
      pricePerDay: 0,
      available: true,
      description: '',
    });
    setImages(null);
    setImageUrl('');
    setImageInputType('upload');
    setShowForm(true);
  };

  const handleEditEquipment = (item: Item & { vendorName: string }) => {
    setEditingItem(item);
    setSelectedVendorId(item.vendorId);
    setFormData({
      name: item.name,
      category: item.category,
      pricePerDay: item.pricePerDay,
      available: item.available,
      description: item.description,
    });
    setImages(null);
    setImageUrl(item.imageUrl || '');
    setImageInputType(item.imageUrl ? 'url' : 'upload');
    setShowForm(true);
  };

  const handleDeleteEquipment = async (item: Item & { vendorName: string }) => {
    if (confirm(`Are you sure you want to delete ${item.name}?`)) {
      try {
        await softDeleteItem(item.vendorId, item.id);
        loadAllItems();
      } catch (error) {
        console.error('Error deleting item:', error);
        alert('Failed to delete equipment');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedVendorId) {
      alert('Please select a vendor');
      return;
    }

    setSubmitting(true);
    try {
      if (editingItem) {
        // Update existing item
        let finalImageUrl = editingItem.imageUrl || '';
        
        if (imageInputType === 'url' && imageUrl) {
          finalImageUrl = imageUrl;
        } else if (imageInputType === 'upload' && images && images.length > 0) {
          const imageUrls = await uploadItemImages(selectedVendorId, editingItem.id, images);
          if (imageUrls.length > 0) {
            finalImageUrl = imageUrls[0];
          }
        }

        await updateItem(selectedVendorId, editingItem.id, {
          ...formData,
          imageUrl: finalImageUrl,
        });
      } else {
        // Create new item
        let finalImageUrl = '';
        
        if (imageInputType === 'url' && imageUrl) {
          finalImageUrl = imageUrl;
        }

        const itemId = await createItem(selectedVendorId, {
          ...formData,
          imageUrl: finalImageUrl,
        });

        if (imageInputType === 'upload' && images && images.length > 0) {
          const imageUrls = await uploadItemImages(selectedVendorId, itemId, images);
          if (imageUrls.length > 0) {
            await updateItem(selectedVendorId, itemId, { imageUrl: imageUrls[0] });
          }
        }
      }

      setShowForm(false);
      setEditingItem(null);
      loadAllItems();
    } catch (error) {
      console.error('Error saving item:', error);
      alert('Failed to save equipment');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = ['all', ...new Set(allItems.map(item => item.category))];

  const filteredItems = allItems.filter(item => {
    const categoryMatch = filterCategory === 'all' || item.category === filterCategory;
    const availabilityMatch =
      filterAvailability === 'all' ||
      (filterAvailability === 'available' && item.available) ||
      (filterAvailability === 'unavailable' && !item.available);

    return categoryMatch && availabilityMatch;
  });

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading equipment...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">All Equipment</h2>
          <p className="text-gray-600 mt-1">Browse all available equipment across vendors</p>
        </div>
        <button
          onClick={handleAddEquipment}
          className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-sm"
        >
          <Plus className="w-5 h-5" />
          Add Equipment
        </button>
      </div>

      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Vendor
            </label>
            <select
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Vendors</option>
              {vendors.map(vendor => (
                <option key={vendor.id} value={vendor.id}>
                  {vendor.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Category
            </label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              {categories.map(category => (
                <option key={category} value={category}>
                  {category === 'all' ? 'All Categories' : category}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Filter by Availability
            </label>
            <select
              value={filterAvailability}
              onChange={(e) => setFilterAvailability(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Equipment</option>
              <option value="available">Available Only</option>
              <option value="unavailable">Unavailable Only</option>
            </select>
          </div>
        </div>
      </div>

      {filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={`${item.vendorId}-${item.id}`}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition"
            >
              <div className="h-48 bg-gray-200 overflow-hidden">
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt={item.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Package className="w-16 h-16" />
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-gray-900 mb-1">{item.name}</h3>
                    <p className="text-sm text-gray-500">{item.category}</p>
                  </div>
                  <span
                    className={`px-2 py-1 text-xs font-medium rounded ${
                      item.available
                        ? 'bg-green-100 text-green-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}
                  >
                    {item.available ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="flex items-center gap-2 text-sm text-gray-600 mb-3">
                  <Store className="w-4 h-4" />
                  <span>{item.vendorName}</span>
                </div>

                <p className="text-sm text-gray-600 mb-4 line-clamp-2">{item.description}</p>

                <div className="flex items-center justify-between pt-4 border-t border-gray-200 mb-4">
                  <span className="text-2xl font-bold text-green-600">
                    ₹{item.pricePerDay}
                    <span className="text-sm text-gray-500 font-normal">/day</span>
                  </span>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => handleEditEquipment(item)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDeleteEquipment(item)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-12 bg-white rounded-xl border border-gray-200">
          <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No equipment found</h3>
          <p className="text-gray-600">Try adjusting your filters or add equipment to vendors</p>
        </div>
      )}

      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <Package className="w-5 h-5 text-green-600 mt-0.5" />
          <div>
            <h4 className="font-semibold text-green-900 mb-1">Total Equipment Summary</h4>
            <p className="text-sm text-green-700">
              <span className="font-medium">{allItems.length}</span> total equipment items •{' '}
              <span className="font-medium">{allItems.filter(i => i.available).length}</span> available •{' '}
              <span className="font-medium">{allItems.filter(i => !i.available).length}</span> unavailable
            </p>
          </div>
        </div>
      </div>

      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900">
                {editingItem ? 'Edit Equipment' : 'Add New Equipment'}
              </h2>
              <button
                onClick={() => setShowForm(false)}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Select Vendor *
                </label>
                <select
                  value={selectedVendorId}
                  onChange={(e) => setSelectedVendorId(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  required
                >
                  {vendors.map(vendor => (
                    <option key={vendor.id} value={vendor.id}>
                      {vendor.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Equipment Name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="Tractor, Harvester, etc."
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Category *
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  >
                    <option value="">Select category</option>
                    <option value="Tractor">Tractor</option>
                    <option value="Harvester">Harvester</option>
                    <option value="Plough">Plough</option>
                    <option value="Seeder">Seeder</option>
                    <option value="Sprayer">Sprayer</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Price Per Day (₹) *
                  </label>
                  <input
                    type="number"
                    name="pricePerDay"
                    value={formData.pricePerDay}
                    onChange={(e) => setFormData({ ...formData, pricePerDay: parseFloat(e.target.value) || 0 })}
                    min="0"
                    step="0.01"
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Availability Status
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.available}
                      onChange={(e) => setFormData({ ...formData, available: e.target.checked })}
                      className="w-5 h-5 text-green-600 border-gray-300 rounded focus:ring-green-500"
                    />
                    <span className="text-sm text-gray-700">Available for rent</span>
                  </label>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Description *
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={4}
                  placeholder="Equipment specifications, features, condition, etc."
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Upload Image
                </label>
                
                <div className="flex gap-4 mb-4">
                  <button
                    type="button"
                    onClick={() => setImageInputType('upload')}
                    className={`px-4 py-2 rounded-lg transition ${
                      imageInputType === 'upload'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageInputType('url')}
                    className={`px-4 py-2 rounded-lg transition ${
                      imageInputType === 'url'
                        ? 'bg-green-600 text-white'
                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}
                  >
                    Image URL
                  </button>
                </div>

                {imageInputType === 'upload' ? (
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-green-500 transition">
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImages(e.target.files)}
                      className="hidden"
                      id="equipment-image"
                    />
                    <label htmlFor="equipment-image" className="cursor-pointer">
                      <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-sm text-green-600 font-medium mb-1">
                        Click to upload or drag and drop
                      </p>
                      <p className="text-xs text-gray-500">PNG, JPG up to 10MB</p>
                    </label>
                    {images && images.length > 0 && (
                      <p className="mt-2 text-sm text-gray-600">{images.length} file(s) selected</p>
                    )}
                  </div>
                ) : (
                  <div>
                    <input
                      key="image-url-input"
                      type="url"
                      value={imageUrl || ''}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://example.com/image.jpg"
                      className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                    />
                    {imageUrl && (
                      <div className="mt-3">
                        <img
                          src={imageUrl}
                          alt="Preview"
                          className="w-full h-48 object-cover rounded-lg"
                          onError={(e) => {
                            (e.target as HTMLImageElement).style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
                >
                  {submitting ? (editingItem ? 'Updating...' : 'Adding...') : (editingItem ? 'Update Equipment' : 'Add Equipment')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
