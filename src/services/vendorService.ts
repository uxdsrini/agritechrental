import { collection, addDoc, updateDoc, doc, getDocs, getDoc, query, where, Timestamp, deleteDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Vendor } from '../types';

export async function getVendors(includeDeleted = false): Promise<Vendor[]> {
  try {
    const vendorsRef = collection(db, 'vendors');
    const snapshot = await getDocs(vendorsRef);
    
    const vendors = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as Vendor[];
    
    // Filter out deleted vendors on the client side if needed
    if (!includeDeleted) {
      return vendors.filter(vendor => !vendor.deleted);
    }
    
    return vendors;
  } catch (error) {
    console.error('Error fetching vendors:', error);
    return [];
  }
}

export async function getVendor(id: string): Promise<Vendor | null> {
  const docRef = doc(db, 'vendors', id);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) return null;

  return {
    id: docSnap.id,
    ...docSnap.data(),
    createdAt: docSnap.data().createdAt?.toDate(),
    updatedAt: docSnap.data().updatedAt?.toDate(),
  } as Vendor;
}

export async function createVendor(vendor: Omit<Vendor, 'id' | 'createdAt' | 'updatedAt'>): Promise<string> {
  const vendorsRef = collection(db, 'vendors');
  const docRef = await addDoc(vendorsRef, {
    ...vendor,
    rating: vendor.rating || 0,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    deleted: false,
  });
  return docRef.id;
}

export async function updateVendor(id: string, data: Partial<Vendor>): Promise<void> {
  const docRef = doc(db, 'vendors', id);
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
}

export async function softDeleteVendor(id: string): Promise<void> {
  const docRef = doc(db, 'vendors', id);
  await updateDoc(docRef, {
    deleted: true,
    updatedAt: Timestamp.now(),
  });
}

export async function restoreVendor(id: string): Promise<void> {
  const docRef = doc(db, 'vendors', id);
  await updateDoc(docRef, {
    deleted: false,
    updatedAt: Timestamp.now(),
  });
}

export async function hardDeleteVendor(id: string): Promise<void> {
  const docRef = doc(db, 'vendors', id);
  await deleteDoc(docRef);
}
