export type SurplusType = 'packaged' | 'prepared';

export interface SurplusListing {
  id: string;
  name: string;
  type: SurplusType;
  quantity: string;
  location: string;
  timeLabel: string;
  advisory: string;
  photoUri?: string;
}

const listings: SurplusListing[] = [];

export function addSurplusListing(listing: SurplusListing) {
  listings.unshift(listing);
}

export function getSurplusListings() {
  return listings;
}
