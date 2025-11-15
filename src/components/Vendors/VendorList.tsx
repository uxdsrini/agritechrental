import { Vendor } from '../../types';
import { Plus, Edit2, Trash2, RefreshCw, MapPin, Phone, Star, Store } from 'lucide-react';

interface VendorListProps {
  vendors: Vendor[];
  onAdd: () => void;
  onEdit: (vendor: Vendor) => void;
  onDelete: (vendor: Vendor) => void;
  onRestore: (vendor: Vendor) => void;
  onView: (vendor: Vendor) => void;
  showDeleted: boolean;
  onToggleDeleted: () => void;
}

export default function VendorList({
  vendors,
  onAdd,
  onEdit,
  onDelete,
  onRestore,
  onView,
  showDeleted,
  onToggleDeleted,
}: VendorListProps) {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Vendors</h2>
          <p className="text-gray-600 mt-1">Manage equipment vendors and suppliers</p>
        </div>
        <div className="flex gap-3">
          <button
            onClick={onToggleDeleted}
            className="flex items-center gap-2 px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition"
          >
            <RefreshCw className="w-4 h-4" />
            {showDeleted ? 'Hide Deleted' : 'Show Deleted'}
          </button>
          <button
            onClick={onAdd}
            className="flex items-center gap-2 px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition shadow-sm"
          >
            <Plus className="w-5 h-5" />
            Add Vendor
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {vendors.map((vendor) => (
          <div
            key={vendor.id}
            className={`bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition ${
              vendor.deleted ? 'opacity-60' : ''
            }`}
          >
            <div
              onClick={() => onView(vendor)}
              className="cursor-pointer"
            >
              <div className="h-48 bg-gray-200 overflow-hidden">
                {vendor.images && vendor.images.length > 0 ? (
                  <img
                    src={vendor.images[0]}
                    alt={vendor.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Store className="w-16 h-16" />
                  </div>
                )}
              </div>

              <div className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <h3 className="text-lg font-semibold text-gray-900">{vendor.name}</h3>
                  {vendor.deleted && (
                    <span className="px-2 py-1 bg-red-100 text-red-700 text-xs font-medium rounded">
                      Deleted
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1 mb-2">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="text-sm font-medium text-gray-700">
                    {typeof vendor.rating === 'number' ? vendor.rating.toFixed(1) : '0.0'}
                  </span>
                </div>

                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span className="truncate">{vendor.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>{vendor.phone}</span>
                  </div>
                </div>

                <p className="mt-3 text-sm text-gray-600 line-clamp-2">{vendor.description}</p>
              </div>
            </div>

            <div className="px-5 pb-4 flex gap-2">
              {!vendor.deleted ? (
                <>
                  <button
                    onClick={() => onEdit(vendor)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 transition"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => onDelete(vendor)}
                    className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-red-50 text-red-700 rounded-lg hover:bg-red-100 transition"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete
                  </button>
                </>
              ) : (
                <button
                  onClick={() => onRestore(vendor)}
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-green-50 text-green-700 rounded-lg hover:bg-green-100 transition"
                >
                  <RefreshCw className="w-4 h-4" />
                  Restore
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      {vendors.length === 0 && (
        <div className="text-center py-12">
          <Store className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No vendors found</h3>
          <p className="text-gray-600 mb-6">Get started by adding your first vendor</p>
          <button
            onClick={onAdd}
            className="inline-flex items-center gap-2 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
          >
            <Plus className="w-5 h-5" />
            Add Vendor
          </button>
        </div>
      )}
    </div>
  );
}
