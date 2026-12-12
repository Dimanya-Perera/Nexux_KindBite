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

export type VehicleType = 'motorbike' | 'bicycle' | 'car' | 'van';
export type PreferredShift = 'evening' | 'late-night' | 'custom';

export interface VolunteerRegistrationDraft {
  vehicle: VehicleType | null;
  operatingRadius: number;
  availableDays: string[];
  preferredShift: PreferredShift | null;
  customShiftStart: string;
  customShiftEnd: string;
  nicOrPassport: string;
  emergencyMobile: string;
  emergencyRelation: string;
  licenseFrontName: string | null;
  licenseBackName: string | null;
  pledgeSafeDelivery: boolean;
  pledgeResponsibleVehicle: boolean;
}

let registrationDraft: RegistrationDraft | null = null;
let volunteerDraft: VolunteerRegistrationDraft = {
  vehicle: null,
  operatingRadius: 8,
  availableDays: [],
  preferredShift: null,
  customShiftStart: '',
  customShiftEnd: '',
  nicOrPassport: '',
  emergencyMobile: '',
  emergencyRelation: '',
  licenseFrontName: null,
  licenseBackName: null,
  pledgeSafeDelivery: false,
  pledgeResponsibleVehicle: false,
};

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

export function saveVolunteerRegistrationDraft(draft: VolunteerRegistrationDraft) {
  volunteerDraft = draft;
}

export function getVolunteerRegistrationDraft() {
  return volunteerDraft;
}

export function clearRegistrationDraft() {
  registrationDraft = null;
  volunteerDraft = {
    vehicle: null,
    operatingRadius: 8,
    availableDays: [],
    preferredShift: null,
    customShiftStart: '',
    customShiftEnd: '',
    nicOrPassport: '',
    emergencyMobile: '',
    emergencyRelation: '',
    licenseFrontName: null,
    licenseBackName: null,
    pledgeSafeDelivery: false,
    pledgeResponsibleVehicle: false,
  };
}
