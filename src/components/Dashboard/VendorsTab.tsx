import { useState, useEffect } from 'react';
import { Vendor } from '../../types';
import { getVendors, createVendor, updateVendor, softDeleteVendor, restoreVendor } from '../../services/vendorService';
import { uploadVendorImages } from '../../services/storageService';
import VendorList from '../Vendors/VendorList';
import VendorForm from '../Vendors/VendorForm';
import VendorDetail from '../Vendors/VendorDetail';

export default function VendorsTab() {
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [showForm, setShowForm] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);
  const [viewingVendor, setViewingVendor] = useState<Vendor | null>(null);
  const [showDeleted, setShowDeleted] = useState(false);

  const loadVendors = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await getVendors(showDeleted);
      setVendors(data || []);
    } catch (error: any) {
      console.error('Error loading vendors:', error);
      setVendors([]);
      const errorMessage = error?.message || 'Failed to load vendors';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadVendors();
  }, [showDeleted]);

  const handleAddVendor = () => {
    setEditingVendor(null);
    setShowForm(true);
  };

  const handleEditVendor = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setShowForm(true);
    setViewingVendor(null);
  };

  const handleSubmitVendor = async (data: Partial<Vendor>, images: FileList | null, providedImageUrls?: string[]) => {
    try {
      if (editingVendor) {
        let imageUrls = editingVendor.images || [];

        if (images && images.length > 0) {
          const newUrls = await uploadVendorImages(editingVendor.id, images);
          imageUrls = [...imageUrls, ...newUrls];
        }

        if (providedImageUrls && providedImageUrls.length > 0) {
          imageUrls = [...imageUrls, ...providedImageUrls];
        }

        await updateVendor(editingVendor.id, {
          ...data,
          images: imageUrls,
        });
      } else {
        let initialImages: string[] = [];
        
        if (providedImageUrls && providedImageUrls.length > 0) {
          initialImages = providedImageUrls;
        }

        const vendorId = await createVendor({
          ...data as Omit<Vendor, 'id' | 'createdAt' | 'updatedAt'>,
          images: initialImages,
        });

        if (images && images.length > 0) {
          const uploadedUrls = await uploadVendorImages(vendorId, images);
          await updateVendor(vendorId, { images: [...initialImages, ...uploadedUrls] });
        }
      }

      setShowForm(false);
      setEditingVendor(null);
      loadVendors();
    } catch (error) {
      console.error('Error saving vendor:', error);
      throw error;
    }
  };

  const handleDeleteVendor = async (vendor: Vendor) => {
    if (confirm(`Are you sure you want to delete ${vendor.name}?`)) {
      await softDeleteVendor(vendor.id);
      loadVendors();
    }
  };

  const handleRestoreVendor = async (vendor: Vendor) => {
    await restoreVendor(vendor.id);
    loadVendors();
  };

  const handleViewVendor = (vendor: Vendor) => {
    setViewingVendor(vendor);
  };

  if (loading) {
    return <div className="text-center py-12 text-gray-500">Loading vendors...</div>;
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-6">
        <h3 className="text-lg font-semibold text-red-800 mb-2">Error Loading Vendors</h3>
        <p className="text-red-700 mb-4">{error}</p>
        <button
          onClick={loadVendors}
          className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <>
      <VendorList
        vendors={vendors}
        onAdd={handleAddVendor}
        onEdit={handleEditVendor}
        onDelete={handleDeleteVendor}
        onRestore={handleRestoreVendor}
        onView={handleViewVendor}
        showDeleted={showDeleted}
        onToggleDeleted={() => setShowDeleted(!showDeleted)}
      />

      {showForm && (
        <VendorForm
          vendor={editingVendor}
          onSubmit={handleSubmitVendor}
          onClose={() => {
            setShowForm(false);
            setEditingVendor(null);
          }}
        />
      )}

      {viewingVendor && (
        <VendorDetail
          vendor={viewingVendor}
          onClose={() => setViewingVendor(null)}
          onEdit={handleEditVendor}
        />
      )}
    </>
  );
}
