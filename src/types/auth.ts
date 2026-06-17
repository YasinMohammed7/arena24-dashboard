export interface AuthInputProps {
    label: string;
    type?: string;
    value?: string;
    register?: any;
    error?: string;
    name?: string;
    icon?: React.ReactNode;
    onChange?: React.ChangeEventHandler<HTMLInputElement>;
    onClick?: React.MouseEventHandler<HTMLSpanElement>;
    maxLength?: number;
    isValid?: boolean;
    readOnly?: boolean;
}


export interface ApiError {
    message: string
    statusCode: number
    error?: string
    details?: Details
}

export interface Details {
    message?: string
    statusCode?: number
    error?: string
}

export class CustomApiError extends Error implements ApiError {
    statusCode: number;
    error?: string;
    details?: Details;

    constructor(message: string, statusCode: number, error?: string, details?: Details) {
        super(message);
        this.name = 'CustomApiError';
        this.statusCode = statusCode;
        this.error = error;
        this.details = details;
    }
}

export type UserResponse = {
    id: string;
    name: string;
    phone: string;
    ownerId: string | null;
    email: string;
    createdAt: string;
    updatedAt: string;
}

export interface AuthResponse<T = UserResponse> {
    status?: number;
    message: string;
    data?: T;
}

export interface SendVerificationCodeData {
    contact: string
}

export interface VerificationCodeResponse {
    code: string;
    contact: string;
}

export interface VerifyPhoneNumberData {
    contact: string
    code: string
}

export type VerifyPhoneNumberResponse = AuthResponse & {
    valid: boolean;
};