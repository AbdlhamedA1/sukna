export interface ApartmentListItem {
  _id: string;
  title: string;
  titleAr?: string;
  rentalPrice: number;
  priceUnit?: 'month' | 'term' | 'bed';
  depositAmount?: number;
  rentalType: 'entire' | 'shared' | 'private_room';
  bedrooms: number | null;
  bathrooms: number | null;
  floor: number | null;
  floorNote?: string;
  furnishedStatus: 'furnished' | 'semi_furnished' | 'unfurnished' | null;
  images: string[];
  isFeatured?: boolean;
  buildingId: {
    _id: string;
    name: string;
    nameAr?: string;
    streetAddress: string;
    streetAddressAr?: string;
    googleMapsUrl: string;
    location?: { lat: number; lng: number } | null;
  };
}

export interface Paginated<T> {
  data: T[];
  pagination: { page: number; limit: number; total: number; pages: number };
}
