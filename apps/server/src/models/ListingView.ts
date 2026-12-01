import { Schema, model, type Types } from 'mongoose';

/**
 * One row per (listing, Cairo calendar day, anonymous visitor). The visitor is a one-way hash of
 * IP + user agent + day + a server secret, so no IP or identity is stored and the same person
 * opening the same listing again that day is not counted twice.
 */
export interface IListingView {
  apartmentId: Types.ObjectId;
  day: string; // YYYY-MM-DD, Africa/Cairo
  visitor: string;
  createdAt: Date;
}

const listingViewSchema = new Schema<IListingView>(
  {
    apartmentId: { type: Schema.Types.ObjectId, ref: 'Apartment', required: true },
    day: { type: String, required: true },
    visitor: { type: String, required: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);
listingViewSchema.index({ apartmentId: 1, day: 1, visitor: 1 }, { unique: true });
listingViewSchema.index({ day: 1 });

export const ListingView = model<IListingView>('ListingView', listingViewSchema);
