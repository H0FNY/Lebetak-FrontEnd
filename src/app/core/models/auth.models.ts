// DTOs matching Backend
export interface AccountRegisterDTO {
    User_Name: string;
    email: string;
    password: string;
    Confirm_Password: string;
    Phone_Number: string;
    profileImage?: File | null;
    latitude: string;
    longitude: string;
    Role: string; // 'Client', 'Worker', 'Owner'
    First_Name: string;
    Last_Name: string;

    // Location Region
    LocationURL?: string; // Optional in DTO but might be needed
    City: string;
    Region: string;
    Street?: string;
    ApartmentNumber?: string;

    // SSN
    SSN_FrontImageURL: File; // Required
    SSN_BackImageURL: File;  // Required
}

export interface ClientRegisterDTO extends AccountRegisterDTO {
    // No extra fields for client in the provided C# code
}

export interface WorkerRegisterDTO extends AccountRegisterDTO {
    Description: string;
    CategoryId: number; // int
    HourlyPrice: number; // int
    ExperienceYears: number; // int
    WorkerSkills?: string[]; // List<string>
}

export interface OwnerRegisterDTO extends AccountRegisterDTO {
    CompaneyName: string;
    LogoImageUrl?: File | null;
    PannerUrl?: File | null;
    Descreption: string; // Note spelling in C#: 'Descreption'
    CategoryId: number; // int
}

// Login interfaces
export interface LoginRequest {
    text: string;  // email or username
    password: string;
    rememberMe: boolean;
}

export interface LoginResponse {
    token: string;
    email: string;
    userName?: string;
    id?: string;
    image?: string;
    role: string;
}

export interface UserInfo {
    id: string;
    email: string;
    name: string;
    token?: string;
    image?: string;
    role: string;
}
