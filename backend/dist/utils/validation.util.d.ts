import { z } from 'zod';
export declare const registerSchema: z.ZodObject<{
    email: z.ZodString;
    name: z.ZodString;
    password: z.ZodString;
    role: z.ZodEnum<["CONSUMER", "PROVIDER"]>;
    phoneNumber: z.ZodOptional<z.ZodString>;
    city: z.ZodOptional<z.ZodString>;
    bio: z.ZodOptional<z.ZodString>;
    expertise: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    serviceAreas: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    role: "PROVIDER" | "CONSUMER";
    password: string;
    phoneNumber?: string | undefined;
    city?: string | undefined;
    bio?: string | undefined;
    expertise?: string[] | undefined;
    serviceAreas?: string[] | undefined;
}, {
    name: string;
    email: string;
    role: "PROVIDER" | "CONSUMER";
    password: string;
    phoneNumber?: string | undefined;
    city?: string | undefined;
    bio?: string | undefined;
    expertise?: string[] | undefined;
    serviceAreas?: string[] | undefined;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const createServiceSchema: z.ZodObject<{
    title: z.ZodString;
    description: z.ZodString;
    categoryId: z.ZodNumber;
    basePrice: z.ZodNumber;
    images: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    pricingNote: z.ZodOptional<z.ZodString>;
    minBookingHours: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    title: string;
    description: string;
    categoryId: number;
    basePrice: number;
    images?: string[] | undefined;
    tags?: string[] | undefined;
    pricingNote?: string | undefined;
    minBookingHours?: number | undefined;
}, {
    title: string;
    description: string;
    categoryId: number;
    basePrice: number;
    images?: string[] | undefined;
    tags?: string[] | undefined;
    pricingNote?: string | undefined;
    minBookingHours?: number | undefined;
}>;
export declare const updateServiceSchema: z.ZodObject<{
    title: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    categoryId: z.ZodOptional<z.ZodNumber>;
    basePrice: z.ZodOptional<z.ZodNumber>;
    images: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    pricingNote: z.ZodOptional<z.ZodString>;
    minBookingHours: z.ZodOptional<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    title?: string | undefined;
    description?: string | undefined;
    categoryId?: number | undefined;
    basePrice?: number | undefined;
    images?: string[] | undefined;
    tags?: string[] | undefined;
    pricingNote?: string | undefined;
    minBookingHours?: number | undefined;
}, {
    title?: string | undefined;
    description?: string | undefined;
    categoryId?: number | undefined;
    basePrice?: number | undefined;
    images?: string[] | undefined;
    tags?: string[] | undefined;
    pricingNote?: string | undefined;
    minBookingHours?: number | undefined;
}>;
export declare const createBookingSchema: z.ZodObject<{
    serviceId: z.ZodNumber;
    scheduledDate: z.ZodString;
    scheduledTime: z.ZodString;
    smartBriefData: z.ZodObject<{
        spaceSize: z.ZodString;
        requirements: z.ZodArray<z.ZodString, "many">;
        serviceHistory: z.ZodString;
        desiredOutcome: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        spaceSize: string;
        requirements: string[];
        serviceHistory: string;
        desiredOutcome: string;
    }, {
        spaceSize: string;
        requirements: string[];
        serviceHistory: string;
        desiredOutcome: string;
    }>;
    loyaltyPointsUsed: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    serviceId: number;
    scheduledDate: string;
    scheduledTime: string;
    smartBriefData: {
        spaceSize: string;
        requirements: string[];
        serviceHistory: string;
        desiredOutcome: string;
    };
    loyaltyPointsUsed: number;
}, {
    serviceId: number;
    scheduledDate: string;
    scheduledTime: string;
    smartBriefData: {
        spaceSize: string;
        requirements: string[];
        serviceHistory: string;
        desiredOutcome: string;
    };
    loyaltyPointsUsed?: number | undefined;
}>;
export declare const qualityAuditSchema: z.ZodObject<{
    cleanliness: z.ZodNumber;
    timeliness: z.ZodNumber;
    professionalism: z.ZodNumber;
    completeness: z.ZodNumber;
    overallRating: z.ZodNumber;
    review: z.ZodOptional<z.ZodString>;
    issueReported: z.ZodDefault<z.ZodBoolean>;
    issueType: z.ZodOptional<z.ZodString>;
    issueDescription: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    cleanliness: number;
    timeliness: number;
    professionalism: number;
    completeness: number;
    overallRating: number;
    issueReported: boolean;
    review?: string | undefined;
    issueType?: string | undefined;
    issueDescription?: string | undefined;
}, {
    cleanliness: number;
    timeliness: number;
    professionalism: number;
    completeness: number;
    overallRating: number;
    review?: string | undefined;
    issueReported?: boolean | undefined;
    issueType?: string | undefined;
    issueDescription?: string | undefined;
}>;
export declare const contactMessageSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    subject: z.ZodOptional<z.ZodString>;
    message: z.ZodString;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    message: string;
    subject?: string | undefined;
}, {
    name: string;
    email: string;
    message: string;
    subject?: string | undefined;
}>;
export declare const validate: (schema: z.ZodSchema) => (req: any, res: any, next: any) => any;
//# sourceMappingURL=validation.util.d.ts.map