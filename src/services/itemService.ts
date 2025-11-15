import { collection, addDoc, updateDoc, doc, getDocs, getDoc, query, where, Timestamp, deleteDoc, setDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Item } from '../types';

export async function getItems(vendorId: string, includeDeleted = false): Promise<Item[]> {
  try {
    const itemsRef = collection(db, 'vendors', vendorId, 'items');
    const snapshot = await getDocs(itemsRef);
    
    const items = snapshot.docs.map(doc => ({
      id: doc.id,
      vendorId,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate(),
      updatedAt: doc.data().updatedAt?.toDate(),
    })) as Item[];
    
    // Filter out deleted items on the client side if needed
    if (!includeDeleted) {
      return items.filter(item => !item.deleted);
    }
    
    return items;
  } catch (error) {
    console.error('Error fetching items:', error);
    return [];
  }
}

export async function getItem(vendorId: string, itemId: string): Promise<Item | null> {
  const docRef = doc(db, 'vendors', vendorId, 'items', itemId);
  const docSnap = await getDoc(docRef);

  if (!docSnap.exists()) return null;

  return {
    id: docSnap.id,
    vendorId,
    ...docSnap.data(),
    createdAt: docSnap.data().createdAt?.toDate(),
    updatedAt: docSnap.data().updatedAt?.toDate(),
  } as Item;
}

export async function createItem(vendorId: string, item: Omit<Item, 'id' | 'vendorId' | 'createdAt' | 'updatedAt'>): Promise<string> {
  // Create in vendor subcollection
  const itemsRef = collection(db, 'vendors', vendorId, 'items');
  const docRef = await addDoc(itemsRef, {
    ...item,
    vendorId,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    deleted: false,
  });
  
  // Also store in root-level equipment collection for easy access
  const equipmentRef = doc(db, 'equipment', docRef.id);
  await setDoc(equipmentRef, {
    ...item,
    vendorId,
    createdAt: Timestamp.now(),
    updatedAt: Timestamp.now(),
    deleted: false,
  });
  
  return docRef.id;
}

export async function updateItem(vendorId: string, itemId: string, data: Partial<Item>): Promise<void> {
  // Update in vendor subcollection
  const docRef = doc(db, 'vendors', vendorId, 'items', itemId);
  await updateDoc(docRef, {
    ...data,
    updatedAt: Timestamp.now(),
  });
  
  // Also update in root-level equipment collection (if it exists)
  try {
    const equipmentRef = doc(db, 'equipment', itemId);
    const equipmentDoc = await getDoc(equipmentRef);
    if (equipmentDoc.exists()) {
      await updateDoc(equipmentRef, {
        ...data,
        updatedAt: Timestamp.now(),
      });
    } else {
      // If it doesn't exist, create it
      await setDoc(equipmentRef, {
        ...data,
        vendorId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
        deleted: false,
      });
    }
  } catch (error) {
    console.warn('Could not update equipment collection:', error);
  }
}

export async function softDeleteItem(vendorId: string, itemId: string): Promise<void> {
  // Soft delete in vendor subcollection
  const docRef = doc(db, 'vendors', vendorId, 'items', itemId);
  await updateDoc(docRef, {
    deleted: true,
    updatedAt: Timestamp.now(),
  });
  
  // Also soft delete in root-level equipment collection (if it exists)
  try {
    const equipmentRef = doc(db, 'equipment', itemId);
    const equipmentDoc = await getDoc(equipmentRef);
    if (equipmentDoc.exists()) {
      await updateDoc(equipmentRef, {
        deleted: true,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.warn('Could not delete from equipment collection:', error);
  }
}

export async function restoreItem(vendorId: string, itemId: string): Promise<void> {
  // Restore in vendor subcollection
  const docRef = doc(db, 'vendors', vendorId, 'items', itemId);
  await updateDoc(docRef, {
    deleted: false,
    updatedAt: Timestamp.now(),
  });
  
  // Also restore in root-level equipment collection (if it exists)
  try {
    const equipmentRef = doc(db, 'equipment', itemId);
    const equipmentDoc = await getDoc(equipmentRef);
    if (equipmentDoc.exists()) {
      await updateDoc(equipmentRef, {
        deleted: false,
        updatedAt: Timestamp.now(),
      });
    }
  } catch (error) {
    console.warn('Could not restore in equipment collection:', error);
  }
}

export async function hardDeleteItem(vendorId: string, itemId: string): Promise<void> {
  const docRef = doc(db, 'vendors', vendorId, 'items', itemId);
  await deleteDoc(docRef);
}
