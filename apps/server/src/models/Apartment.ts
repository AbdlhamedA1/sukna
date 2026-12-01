import { Schema, model, type Document, type Types } from 'mongoose';

export type RentalType = 'entire' | 'shared' | 'private_room';
export type FurnishedStatus = 'furnished' | 'semi_furnished' | 'unfurnished';
export type ListingStatus = 'pending' | 'published' | 'rejected' | 'unpublished';
export type AvailabilityStatus = 'available' | 'rented';
export type PriceUnit = 'month' | 'term' | 'bed';

export interface INearbyPlace {
  name: string;
  nameAr?: string;
  category: string;
  distance: string;
}

export interface IApartment extends Document {
  buildingId: Types.ObjectId;
  title: string;
  titleAr?: string;
  descriptionAr?: string;
  description: string;
  rentalPrice: number;
  priceUnit: 'month' | 'term' | 'bed';
  depositAmount?: number;
  rentalType: RentalType;
  /** null = the source did not state it; the site hides the row instead of guessing. */
  bedrooms: number | null;
  bathrooms: number | null;
  floor: number | null;
  /** Free text for a floor range such as "Floors 1-5" when a single number does not fit. */
  floorNote: string;
  furnishedStatus: FurnishedStatus | null;
  nearbyPlaces: INearbyPlace[];
  images: string[];
  imagePublicIds: string[];
  ownerName: string;
  ownerPhone: string;
  /** Package chosen when the listing was added; null = none (never expires). */
  packageId?: Types.ObjectId | null;
  packageStartedAt?: Date | null;
  /** Listing is hidden from the public site after this date. null = no expiry. */
  expiresAt?: Date | null;
  listingStatus: ListingStatus;
  availabilityStatus: AvailabilityStatus;
  rejectionReason: string;
  internalAdminNotes: string;
  isDeleted: boolean;
  deletedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

const E164_REGEX = /^\+[1-9]\d{6,14}$/;

const apartmentSchema = new Schema<IApartment>(
  {
    buildingId: { type: Schema.Types.ObjectId, ref: 'Building', required: true },
    title: { type: String, required: true, trim: true, minlength: 5, maxlength: 150 },
    // Optional Arabic content, entered by the admin. Never machine-translated.
    titleAr: { type: String, trim: true, default: '', maxlength: 150 },
    descriptionAr: { type: String, default: '', maxlength: 3000 },
    description: { type: String, required: true, minlength: 20, maxlength: 3000 },
    rentalPrice: { type: Number, required: true, min: 100, max: 500000 },
    priceUnit: { type: String, enum: ['month', 'term', 'bed'], default: 'month' },
    depositAmount: { type: Number, min: 0, max: 500000 },
    rentalType: {
      type: String,
      required: true,
      enum: ['entire', 'shared', 'private_room'],
      default: 'entire',
    },
    bedrooms: { type: Number, default: null, min: 1, max: 15 },
    bathrooms: { type: Number, default: null, min: 1, max: 10 },
    floor: { type: Number, default: null, min: -2, max: 50 },
    floorNote: { type: String, default: '', maxlength: 100 },
    furnishedStatus: {
      type: String,
      enum: ['furnished', 'semi_furnished', 'unfurnished', null],
      default: null,
    },
    nearbyPlaces: {
      type: [
        new Schema(
          {
            name: { type: String, required: true, trim: true, maxlength: 150 },
            nameAr: { type: String, trim: true, default: '', maxlength: 150 },
            category: { type: String, default: '', maxlength: 50 },
            distance: { type: String, default: '', maxlength: 50 },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    images: {
      type: [String],
      required: true,
      validate: [
        (value: string[]) => value.length >= 1 && value.length <= 30,
        'An apartment must have between 1 and 30 images.',
      ],
    },
    imagePublicIds: { type: [String], required: true },
    ownerName: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
    // PROTECTED: E.164 format. Never exposed by public APIs (ADR-008).
    ownerPhone: { type: String, required: true, match: [E164_REGEX, 'Must be E.164 format.'] },
    packageId: { type: Schema.Types.ObjectId, ref: 'AdvertisingPackage', default: null },
    packageStartedAt: { type: Date, default: null },
    expiresAt: { type: Date, default: null },
    listingStatus: {
      type: String,
      required: true,
      enum: ['pending', 'published', 'rejected', 'unpublished'],
      default: 'pending',
    },
    availabilityStatus: {
      type: String,
      required: true,
      enum: ['available', 'rented'],
      default: 'available',
    },
    // Public-facing explanation shown to the landlord on rejection.
    rejectionReason: { type: String, default: '', maxlength: 500 },
    // Confidential staff-only notes, never sent to landlords.
    internalAdminNotes: { type: String, default: '', maxlength: 1000 },
    isDeleted: { type: Boolean, required: true, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true },
);

apartmentSchema.index({ isDeleted: 1, listingStatus: 1, availabilityStatus: 1, rentalPrice: 1 });
apartmentSchema.index({ buildingId: 1, isDeleted: 1, listingStatus: 1 });
apartmentSchema.index({ isDeleted: 1, listingStatus: 1, bedrooms: 1, furnishedStatus: 1 });
apartmentSchema.index({ createdAt: -1 });

export const Apartment = model<IApartment>('Apartment', apartmentSchema);
