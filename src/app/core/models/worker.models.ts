export interface ProjectCardDTO {
    id: number;
    title: string;
    description: string;
    image: string;
}


export interface MyProfileWorker {
    // User Info
    email: string;
    userName: string;
    phoneNumber: string;
    first_Name: string;
    last_Name: string;
    profile_Image: string;
    city: string;
    region: string;
    street: string;
    apartmentNumber: string;
    fssn: string;
    bssn: string;
    wallertBalance: number;

    // Worker Info
    description: string;
    experience_Years: number;
    rate: number;
    numberOfRates: number;
    hourlyPrice: number;
    category_Title: string;
    skills: string[];
    projects: ProjectCardDTO[];
}
