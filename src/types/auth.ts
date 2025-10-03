export interface RegisterDto {
    fullName: string;
    birthDate: string; // в ISO формате
    email: string;
    password: string;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface JwtPayload {
    id: number;
    role: number;
}

export interface iUser {
    id: number,
    fullName: string,
    birthDate: Date,
    email: string,
    password?: string,
    roleId?: number,
    statusId?: number
}
