export interface Listing {
  _id: string;
  title: string;
  description: string;
  price: number;
  locationName: string;
  latitude: number;
  longitude: number;
  size: number;
  images: string[];
  ownerId: string;
  status: 'available' | 'rented';
  createdAt: string;
  updatedAt: string;
  owner?: { name: string; phone?: string };
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'renter';
  phone?: string;
  createdAt: string;
}

export interface ListingsResponse {
  listings: Listing[];
  total: number;
  page: number;
  pageSize: number;
}
