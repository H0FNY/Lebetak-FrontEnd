export interface SpecialistProject {
  id: number;
  title: string;
  description: string;
  image: string;
}

export interface ProjectDetails {
  id: number;
  title: string;
  description: string;
  totalReacts: number;
  images: string[];
}

export interface SpecialistProfile {
  first_Name: string;
  last_Name: string;
  category_Title: string;
  description: string;
  experience_Years: number;
  hourlyPrice: number;
  rate: number;
  numberOfRates: number;
  city: string;
  region: string;
  street: string;
  apartmentNumber: string;
  profile_Image: string;
  skills: string[];
  projects: SpecialistProject[];
}

export interface Specialist {
  description: string;
  experienceYears: number;
  hourlyRate: number;
  isOnline: boolean;
  isAvailable: boolean;
  isBooked: boolean;
  userId: string;
  firstName: string;
  lastName: string;
  profileImageUrl: string;
  location: string;
  categoryName: string;
  skills: string[];
}

export interface ProjectAddDTO {
  titleOfProject: string;
  descriptionOfProject: string;
  files: File[];
}