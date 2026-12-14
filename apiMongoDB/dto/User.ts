export interface UserAddressProps {
    _id?: string;
    firstName: string;
    lastName: string;
    email?: string;
    mobileNo: string;
    address?: string;
    deliveryInfo?: string;
    region: string;
    city: string;
    isDefault?: boolean;
}

export interface UserModelParams {
    _id?: string;
    firstName: string;
    lastName: string;
    email: string;
    mobileNo: string;
    password: string;
    deliveryInfo: UserAddressProps[];
}

export interface UserLoginParams {
    email: string;
    password: string;
}
