export interface ServiceAnswer {
    id: number;
    text: string;
}

export interface ServiceQuestion {
    id: number;
    text: string;
    answers: ServiceAnswer[];
}

export interface ServiceAnswerDTO {
    questionId: number;
    optionId: number;
}

export interface ServiceAddDTO {
    description: string;
    preferredTime: string;
    companyId: number;
    answers: ServiceAnswerDTO[];
    images?: File[];
}

export interface ServiceListItem {
    id: number;
    clientId: string;
    clientName: string;
    clientPic: string;
    createdDate: string;
    preferredTime: string;
    description: string;
    companyId: number;
    companyName: string;
    companyPic: string;
}
export interface QuestionAndAnswer {
    question: string;
    answer: string;
}

export interface ServiceProfile {
    id: number;
    clientId: string;
    clientName: string;
    clientPic: string;
    createdDate: string;
    preferredTime: string;
    description: string;
    companyId: number;
    companyName: string;
    companyPic: string;
    phone: string;
    email: string;
    images: string[];
    answers: QuestionAndAnswer[];
}
