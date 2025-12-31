export interface CompanyProject {
  id: number;
  title: string;
  description: string;
  totalReacts: number;
  image: string;
}

export interface ProjectDetails {
  id: number;
  title: string;
  description: string;
  totalReacts: number;
  images: string[];
}

export interface CompanyProfile {
  id: number;
  name: string;
  logo: string;
  panner: string;
  description: string;
  isVerified: boolean;
  categoryId: number;
  categoryName: string;
  projects: CompanyProject[];
}

export interface Company {
  id: number;
  name: string;
  logo: string;
  description: string;
  isVerified: boolean;
}