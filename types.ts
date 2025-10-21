export enum Role {
  TEEN = 'teen',
  NGO = 'ngo',
  ADMIN = 'admin',
}

export enum KycStatus {
  PENDING = 'pending',
  VERIFIED = 'verified',
  REJECTED = 'rejected',
}

export enum ActivityStatus {
  PENDING = 'pending',
  APPROVED = 'approved',
  REJECTED = 'rejected',
}

export interface User {
  id: number;
  name: string;
  age: number;
  email: string;
  role: Role;
  points: number;
  badges: string[];
  parent_email: string;
  profile_photo_url: string;
  govt_id_url: string;
  kyc_status: KycStatus;
}

export interface Activity {
  id: number;
  user_id: number;
  title: string;
  description: string;
  category: string;
  proof_photo_url: string;
  selfie_photo_url: string;
  status: ActivityStatus;
  points: number;
  lat?: number;
  lng?: number;
}

export interface Reward {
  id: number;
  name: string;
  description: string;
  cost: number;
  imageUrl: string;
}