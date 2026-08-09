import prisma from '../config/prisma';
import { sendEmail } from '../utils/email.util';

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

export class ContactService {
  /**
   * Create a new contact message
   */
  static async createContactMessage(data: CreateContactMessageData) {
    const { name, email, subject, message } = data;

    // Create contact message in database
    const contactMessage = await prisma.contactMessage.create({
      data: {
        name,
        email,
        subject,
        message,
        status: 'NEW',
      },
    });

    // Send notification email to admin/sub-admin
    try {
      await sendEmail({
        to: process.env.ADMIN_EMAIL || 'admin@urbanserve.com',
        subject: `New Contact Message: ${subject}`,
        html: `
          <h2>New Contact Message Received</h2>
          <p><strong>From:</strong> ${name} (${email})</p>
          <p><strong>Subject:</strong> ${subject}</p>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
          <br>
          <p>Please log in to the admin panel to respond.</p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send notification email:', emailError);
      // Don't fail the request if email fails
    }

    return contactMessage;
  }

  /**
   * Get all contact messages with pagination and filters
   */
  static async getContactMessages(params: GetContactMessagesParams) {
    const { page, limit, status } = params;
    const skip = (page - 1) * limit;

    // Build where clause
    const where: any = {};
    if (status) {
      where.status = status.toUpperCase();
    }

    // Get messages
    const messages = await prisma.contactMessage.findMany({
      where,
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Get total count
    const total = await prisma.contactMessage.count({ where });

    return {
      messages,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get single contact message by ID
   */
  static async getContactMessageById(messageId: number) {
    const message = await prisma.contactMessage.findUnique({
      where: { id: messageId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!message) {
      throw new Error('Message not found');
    }

    return message;
  }

  /**
   * Reply to a contact message
   */
  static async replyToMessage(
    messageId: number,
    replyMessage: string,
    subAdminId: number
  ) {
    // Get the contact message
    const contactMessage = await prisma.contactMessage.findUnique({
      where: { id: messageId },
    });

    if (!contactMessage) {
      throw new Error('Message not found');
    }

    // Update message with reply
    const updatedMessage = await prisma.contactMessage.update({
      where: { id: messageId },
      data: {
        reply: replyMessage,
        repliedAt: new Date(),
        status: 'RESOLVED',
        userId: subAdminId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    // Send reply email to the user
    try {
      await sendEmail({
        to: contactMessage.email,
        subject: `Re: ${contactMessage.subject}`,
        html: `
          <h2>Response to Your Message</h2>
          <p>Dear ${contactMessage.name},</p>
          <p>Thank you for contacting Urban Rozgar. Here is our response to your inquiry:</p>
          <br>
          <p><strong>Your Message:</strong></p>
          <p>${contactMessage.message}</p>
          <br>
          <p><strong>Our Response:</strong></p>
          <p>${replyMessage}</p>
          <br>
          <p>If you have any further questions, please don't hesitate to contact us again.</p>
          <br>
          <p>Best regards,<br>Urban Rozgar Support Team</p>
        `,
      });
    } catch (emailError) {
      console.error('Failed to send reply email:', emailError);
      // Don't fail the request if email fails
    }

    return updatedMessage;
  }

  /**
   * Mark message as resolved without reply
   */
  static async resolveMessage(messageId: number, subAdminId: number) {
    const message = await prisma.contactMessage.findUnique({
      where: { id: messageId },
    });

    if (!message) {
      throw new Error('Message not found');
    }

    const updatedMessage = await prisma.contactMessage.update({
      where: { id: messageId },
      data: {
        status: 'RESOLVED',
        userId: subAdminId,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    return updatedMessage;
  }

  /**
   * Get contact message statistics
   */
  static async getMessageStats() {
    const [total, newMessages, resolvedMessages] = await Promise.all([
      prisma.contactMessage.count(),
      prisma.contactMessage.count({ where: { status: 'NEW' } }),
      prisma.contactMessage.count({ where: { status: 'RESOLVED' } }),
    ]);

    return {
      total,
      new: newMessages,
      resolved: resolvedMessages,
    };
  }
}
