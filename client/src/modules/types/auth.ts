import { ApiMethodResponse } from "../../api/types"

export type commonAuthVerify = () => Promise<boolean>

export type commonAuthLogin = ({ login, password }: {
    login: string;
    password: string;
}) => Promise<ApiMethodResponse> 

export type commonAuthRegistration = ({
    login, password, hash,
    firstname, surname
}: {
    login: string;
    password: string;
    hash: string;
    firstname: string;
    surname: string;
}) => Promise<boolean>