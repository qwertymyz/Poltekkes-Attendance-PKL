export interface StudentProfileData {
  id: string;
  fullName: string;
  email: string;
  nrm: string;
  phoneNumber: string;
  birthPlace: string;
  birthDate: string;
  gender: string;
  prodiSelected: string;
  status: string;
  avatarUrl: string;
}

export interface EditProfileFormData {
  fullName: string;
  phoneNumber: string;
  birthPlace: string;
  birthDate: string;
  gender: string;
  prodiSelected: string;
}

export interface NewEducationFormData {
  level: string;
  institutionName: string;
  major: string;
  graduationYear: number;
  gpaScore: number;
  city: string;
}
