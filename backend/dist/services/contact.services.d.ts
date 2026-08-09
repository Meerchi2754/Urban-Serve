interface CreateContactMessageData {
    name: string;
    email: string;
    subject: string;
    message: string;
}
interface GetContactMessagesParams {
    page: number;
    limit: number;
    status?: string | undefined;
}
export declare class ContactService {
    /**
     * Create a new contact message
     */
    static createContactMessage(data: CreateContactMessageData): Promise<{
        name: string;
        subject: string | null;
        id: number;
        email: string;
        createdAt: Date;
        userId: number | null;
        status: import(".prisma/client").$Enums.ContactMessageStatus;
        message: string;
        reply: string | null;
        repliedAt: Date | null;
    }>;
    /**
     * Get all contact messages with pagination and filters
     */
    static getContactMessages(params: GetContactMessagesParams): Promise<{
        messages: ({
            user: {
                name: string;
                id: number;
                email: string;
            } | null;
        } & {
            name: string;
            subject: string | null;
            id: number;
            email: string;
            createdAt: Date;
            userId: number | null;
            status: import(".prisma/client").$Enums.ContactMessageStatus;
            message: string;
            reply: string | null;
            repliedAt: Date | null;
        })[];
        pagination: {
            page: number;
            limit: number;
            total: number;
            totalPages: number;
        };
    }>;
    /**
     * Get single contact message by ID
     */
    static getContactMessageById(messageId: number): Promise<{
        user: {
            name: string;
            id: number;
            email: string;
        } | null;
    } & {
        name: string;
        subject: string | null;
        id: number;
        email: string;
        createdAt: Date;
        userId: number | null;
        status: import(".prisma/client").$Enums.ContactMessageStatus;
        message: string;
        reply: string | null;
        repliedAt: Date | null;
    }>;
    /**
     * Reply to a contact message
     */
    static replyToMessage(messageId: number, replyMessage: string, subAdminId: number): Promise<{
        user: {
            name: string;
            id: number;
            email: string;
        } | null;
    } & {
        name: string;
        subject: string | null;
        id: number;
        email: string;
        createdAt: Date;
        userId: number | null;
        status: import(".prisma/client").$Enums.ContactMessageStatus;
        message: string;
        reply: string | null;
        repliedAt: Date | null;
    }>;
    /**
     * Mark message as resolved without reply
     */
    static resolveMessage(messageId: number, subAdminId: number): Promise<{
        user: {
            name: string;
            id: number;
            email: string;
        } | null;
    } & {
        name: string;
        subject: string | null;
        id: number;
        email: string;
        createdAt: Date;
        userId: number | null;
        status: import(".prisma/client").$Enums.ContactMessageStatus;
        message: string;
        reply: string | null;
        repliedAt: Date | null;
    }>;
    /**
     * Get contact message statistics
     */
    static getMessageStats(): Promise<{
        total: number;
        new: number;
        resolved: number;
    }>;
}
export {};
//# sourceMappingURL=contact.services.d.ts.map