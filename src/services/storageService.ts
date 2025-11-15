import { ref, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage';
import { storage } from '../lib/firebase';

export async function uploadImage(file: File, path: string): Promise<string> {
  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, file);
  const url = await getDownloadURL(storageRef);
  return url;
}

export async function deleteImage(path: string): Promise<void> {
  const storageRef = ref(storage, path);
  await deleteObject(storageRef);
}

export async function uploadVendorImages(vendorId: string, files: FileList | File[]): Promise<string[]> {
  const uploadPromises = Array.from(files).map(async (file, index) => {
    const timestamp = Date.now();
    const path = `vendors/${vendorId}/${timestamp}_${index}_${file.name}`;
    return uploadImage(file, path);
  });

  return Promise.all(uploadPromises);
}

export async function uploadItemImage(vendorId: string, itemId: string, file: File): Promise<string> {
  const timestamp = Date.now();
  const path = `vendors/${vendorId}/items/${itemId}/${timestamp}_${file.name}`;
  return uploadImage(file, path);
}

export async function uploadItemImages(vendorId: string, itemId: string, files: FileList | File[]): Promise<string[]> {
  const uploadPromises = Array.from(files).map(async (file, index) => {
    const timestamp = Date.now();
    const path = `vendors/${vendorId}/items/${itemId}/${timestamp}_${index}_${file.name}`;
    return uploadImage(file, path);
  });

  return Promise.all(uploadPromises);
}
