export type RegistrationRole = 'donor' | 'volunteer' | 'recipient';

export interface RegistrationDraft {
  role: RegistrationRole;
  fullName: string;
  email: string;
  countryCode: '+94';
  mobileNumber: string;
  password: string;
  donorProfile?: DonorProfileDraft;
  donorFoodSafety?: DonorFoodSafetyDraft;
}

export type DonorCategory =
  | 'Restaurant / Cafe'
  | 'Bakery & Grocery'
  | 'Event / Catering'
  | 'Individual / Household';

export type DonorFoodType =
  | 'Cooked Meals'
  | 'Bakery Goods'
  | 'Fresh Produce'
  | 'Packaged Foods'
  | 'Pet-Safe Scraps';

export type DonationFrequency = 'Daily' | 'Weekly' | 'On-demand';

export interface DonorProfileDraft {
  category: DonorCategory;
  foodTypes: DonorFoodType[];
  pickupAddress: string;
  pickupWindow: string;
  frequency: DonationFrequency;
}

export interface DonorFoodSafetyDraft {
  license?: {
    name: string;
    mimeType: string;
    size: number;
    uri: string;
  };
  pickupInstructions: string;
  confirmsSafeFood: boolean;
  confirmsAllergens: boolean;
}

let registrationDraft: RegistrationDraft | null = null;

export function saveRegistrationDraft(draft: RegistrationDraft) {
  registrationDraft = draft;
}

export function saveDonorProfileDraft(profile: DonorProfileDraft) {
  if (registrationDraft?.role !== 'donor') {
    throw new Error('Donor registration details are unavailable.');
  }
  registrationDraft = { ...registrationDraft, donorProfile: profile };
}

export function saveDonorFoodSafetyDraft(foodSafety: DonorFoodSafetyDraft) {
  if (registrationDraft?.role !== 'donor') {
    throw new Error('Donor registration details are unavailable.');
  }
  registrationDraft = { ...registrationDraft, donorFoodSafety: foodSafety };
}

export function getRegistrationDraft() {
  return registrationDraft;
}

export function clearRegistrationDraft() {
  registrationDraft = null;
}
