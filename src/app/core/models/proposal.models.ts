export interface ProposalAddDTO {
    Description: string;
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
    statusName: string;
    postId: number;
    images: string[];
}

export interface ProposalReviewDTO {
    ratingValue: number;
    reviewText: string;
}
