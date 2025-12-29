export interface ProposalAddDTO {
    Description: string;
    WorkerId: string;
    Price: number;
    PostId: number;
    Files?: File[];
}

export interface ProposalViewDTO {
    id: number;
    workerId: string;
    workerName: string;
    workerPicUrl: string;
    description: string;
    created_At: string;
    price: number;

    is_Accepted: boolean;
    images: string[];
}
