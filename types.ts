
export enum RegistrationStep {
  REGISTRATION = 'REGISTRATION',
  SUBJECT_SELECTION = 'SUBJECT_SELECTION',
  PAYMENT = 'PAYMENT',
  HALL_TICKET = 'HALL_TICKET'
}

export interface UserData {
  fullName: string;
  email: string;
  mobile: string;
  hallTicketNumber: string;
  examDate?: string;
  examTime?: string;
}

export interface Subject {
  id: string;
  name: string;
  isMandatory: boolean;
  selected: boolean;
}

export const AVAILABLE_SUBJECTS: Subject[] = [
  { id: 'math', name: 'Mathematics', isMandatory: true, selected: true },
  { id: 'logic', name: 'Physics', isMandatory: false, selected: false },
  { id: 'science', name: 'Chemistry', isMandatory: false, selected: false },
];
