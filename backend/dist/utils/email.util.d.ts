interface EmailOptions {
    to: string;
    subject: string;
    html: string;
}
export declare const sendEmail: (options: EmailOptions) => Promise<void>;
export declare const emailTemplates: {
    welcome: (name: string) => string;
    bookingConfirmation: (bookingId: number, serviceName: string, date: string) => string;
    serviceApproved: (serviceName: string) => string;
    serviceRejected: (serviceName: string, reason: string) => string;
};
export {};
//# sourceMappingURL=email.util.d.ts.map