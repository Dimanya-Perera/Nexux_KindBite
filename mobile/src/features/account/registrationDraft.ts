export type RegistrationRole = 'donor' | 'volunteer' | 'recipient';

export interface RegistrationDraft {
  role: RegistrationRole;
  fullName: string;
  email: string;
  countryCode: '+94';
  mobileNumber: string;
  password: string;
}

let registrationDraft: RegistrationDraft | null = null;

export function saveRegistrationDraft(draft: RegistrationDraft) {
  registrationDraft = draft;
}

export function getRegistrationDraft() {
  return registrationDraft;
}

export function clearRegistrationDraft() {
  registrationDraft = null;
}
