import { useState, useEffect } from 'react';
import { Vendor, Item } from '../../types';
import { X, Plus, Edit2, Trash2, RefreshCw, MapPin, Phone, Star, Package } from 'lucide-react';
import { getItems, softDeleteItem, restoreItem } from '../../services/itemService';
import ItemForm from '../Items/ItemForm';

interface VendorDetailProps {
  vendor: Vendor;
  onClose: () => void;
  onEdit: (vendor: Vendor) => void;
}

export default function VendorDetail({ vendor, onClose, onEdit }: VendorDetailProps) {
  const [items, setItems] = useState<Item[]>([]);
  const [loading, setLoading] = useState(true);
  const [showItemForm, setShowItemForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);

  const loadItems = async () => {
    setLoading(true);
    try {
      const data = await getItems(vendor.id, showDeleted);
      setItems(data);
    } catch (error) {
      console.error('Error loading items:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadItems();
  }, [vendor.id, showDeleted]);

  const handleDeleteItem = async (item: Item) => {
    if (confirm(`Are you sure you want to delete ${item.name}?`)) {
      await softDeleteItem(vendor.id, item.id);
      loadItems();
    }
  };

  const handleRestoreItem = async (item: Item) => {
    await restoreItem(vendor.id, item.id);
    loadItems();
  };

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-40">
        <div className="bg-white rounded-2xl shadow-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 flex justify-between items-center">
            <h2 className="text-2xl font-bold text-gray-900">{vendor.name}</h2>
            <div className="flex gap-2">
              <button
                onClick={() => onEdit(vendor)}
                className="flex items-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
              >
                <Edit2 className="w-4 h-4" />
                Edit Vendor
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-lg transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6">
            <div className="mb-8">
              {vendor.images && vendor.images.length > 0 && (
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {vendor.images.map((url, index) => (
                    <img
                      key={index}
                      src={url}
                      alt={`${vendor.name} ${index + 1}`}
                      className="w-full h-48 object-cover rounded-lg"
                    />
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-gray-50 p-6 rounded-xl">
                <div>
                  <div className="flex items-center gap-2 mb-4">
                    <Star className="w-5 h-5 text-yellow-400 fill-current" />
                    <span className="text-lg font-semibold">{vendor.rating.toFixed(1)} Rating</span>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-start gap-2">
                      <MapPin className="w-5 h-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-700">Location</p>
                        <p className="text-gray-600">{vendor.location}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Phone className="w-5 h-5 text-gray-500 mt-0.5" />
                      <div>
                        <p className="font-medium text-gray-700">Phone</p>
                        <p className="text-gray-600">{vendor.phone}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="font-semibold text-gray-900 mb-2">Address</h3>
                  <p className="text-gray-600 mb-4">{vendor.address}</p>
                  <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                  <p className="text-gray-600">{vendor.description}</p>
                </div>
              </div>
            </div>

            <div className="border-t border-gray-200 pt-8">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-900">Equipment Inventory</h3>
                  <p className="text-gray-600 mt-1">Manage available equipment for rent</p>
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowDeleted(!showDeleted)}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
                  >
                    <RefreshCw className="w-4 h-4" />
                    {showDeleted ? 'Hide Deleted' : 'Show Deleted'}
                  </button>
                  <button
                    onClick={() => {
                      setEditingItem(null);
                      setShowItemForm(true);
                    }}
                    className="flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Add Equipment
                  </button>
                </div>
              </div>

              {loading ? (
                <div className="text-center py-8 text-gray-500">Loading equipment...</div>
              ) : items.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className={`bg-white border border-gray-200 rounded-lg p-4 ${
                        item.deleted ? 'opacity-60' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900">{item.name}</h4>
                          <p className="text-sm text-gray-500">{item.category}</p>
                        </div>
                        {item.deleted && (
                          <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
                            Deleted
                          </span>
                        )}
                      </div>

                      {item.imageUrl && (
                        <img
                          src={item.imageUrl}
                          alt={item.name}
                          className="w-full h-32 object-cover rounded-lg mb-3"
                        />
                      )}

                      <p className="text-sm text-gray-600 mb-3 line-clamp-2">{item.description}</p>

                      <div className="flex items-center justify-between mb-3">
                        <span className="text-lg font-bold text-green-600">
                          ₹{item.pricePerDay}/day
                        </span>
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

                      {!item.deleted ? (
                        <div className="flex gap-2">
                          <button
                            onClick={() => {
                              setEditingItem(item);
                              setShowItemForm(true);
                            }}
                            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition text-sm"
                          >
                            <Edit2 className="w-3 h-3" />
                            Edit
                          </button>
                          <button
                            onClick={() => handleDeleteItem(item)}
                            className="flex-1 flex items-center justify-center gap-1 px-3 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition text-sm"
                          >
                            <Trash2 className="w-3 h-3" />
                            Delete
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleRestoreItem(item)}
                          className="w-full flex items-center justify-center gap-1 px-3 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition text-sm"
                        >
                          <RefreshCw className="w-3 h-3" />
                          Restore
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 bg-gray-50 rounded-xl">
                  <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                  <h4 className="text-lg font-medium text-gray-900 mb-2">No equipment added yet</h4>
                  <p className="text-gray-600 mb-4">Start adding equipment to this vendor</p>
                  <button
                    onClick={() => {
                      setEditingItem(null);
                      setShowItemForm(true);
                    }}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    <Plus className="w-4 h-4" />
                    Add Equipment
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {showItemForm && (
        <ItemForm
          vendorId={vendor.id}
          item={editingItem}
          onClose={() => {
            setShowItemForm(false);
            setEditingItem(null);
          }}
          onSuccess={() => {
            setShowItemForm(false);
            setEditingItem(null);
            loadItems();
          }}
        />
      )}
    </>
  );
}
