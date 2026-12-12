export type RegistrationRole = 'donor' | 'volunteer' | 'recipient';

export interface RegistrationDraft {
  role: RegistrationRole;
  fullName: string;
  email: string;
  countryCode: '+94';
  mobileNumber: string;
  password: string;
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
