import { Request } from "express";

export interface ReqUser extends Request {
  user?: {
    id: string;
    name: string;
    email: string;
    role: 'CONSUMER' | 'PROVIDER' | 'SUB_ADMIN' | 'ADMIN';
    providerId?: string; // This comes from JWT as string, we parse to number when needed
  };
}
