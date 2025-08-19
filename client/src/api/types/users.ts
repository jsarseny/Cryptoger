export interface ApiUser {
    id: number;
    fullname: string;
    username: string;
    photo: string;
    description: string;
    publicKey: string;
    online: boolean;
    verify: boolean;
    role: "userTypeDefault" | "userTypeMaximum";
}

export interface ApiIDBUser extends ApiUser {
    last_update: number;
}