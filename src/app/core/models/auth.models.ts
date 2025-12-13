export interface BaseRegistration {
    user_name: string;
    email:string;
    password:string;
    phone_number:string;

    //for perosnal info
    first_name:string;
    last_name:string;
    
    //for address info
    city:string;
    region:string;
    street?:string;
    apartment_number?:string;
    location_url?:string;
}

//this is an interface that extends the base registration interface for a less repeated code

export interface workerRegistraction extends BaseRegistration{
    role:string;

    description:string;
    category_id:string;
    worker_skills:string[];  //a list of skills because the worker can have multiple skills  


    //files for identifications
    profile_image:File | null;
    ssn_front_image_url:File | null;
    ssn_back_image_url:File | null; 
}

export interface OwnerRegistration extends BaseRegistration{
    role:string;
     
    company_name:string;
    company_description:string;
    company_field:string;  //the feild of the company

 LogoImageUrl?: File | null;
  PannerUrl?: File | null;
}
