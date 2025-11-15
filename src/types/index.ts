export interface Vendor {
  id: string;
  name: string;
  phone: string;
  address: string;
  description: string;
  rating: number;
  location: string;
  images: string[];
  createdAt: Date;
  updatedAt: Date;
  deleted?: boolean;
}

export interface Item {
  id: string;
  vendorId: string;
  name: string;
  category: string;
  pricePerDay: number;
  available: boolean;
  description: string;
  imageUrl: string;
  createdAt: Date;
  updatedAt: Date;
  deleted?: boolean;
}
