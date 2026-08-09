"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.emailTemplates = exports.sendEmail = void 0;
const nodemailer_1 = __importDefault(require("nodemailer"));
const transporter = nodemailer_1.default.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT),
    secure: false,
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASSWORD,
    },
});
const sendEmail = (options) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        yield transporter.sendMail({
            from: process.env.EMAIL_FROM,
            to: options.to,
            subject: options.subject,
            html: options.html,
        });
        console.log(`✅ Email sent to ${options.to}`);
    }
    catch (error) {
        console.error('❌ Email sending failed:', error);
        throw new Error('Failed to send email');
    }
});
exports.sendEmail = sendEmail;
// Email Templates
exports.emailTemplates = {
    welcome: (name) => `
    <h1>Welcome to Urban Rozgar, ${name}!</h1>
    <p>Thank you for registering. Your account has been created successfully.</p>
  `,
    bookingConfirmation: (bookingId, serviceName, date) => `
    <h1>Booking Confirmed!</h1>
    <p>Your booking #${bookingId} for ${serviceName} has been confirmed.</p>
    <p>Scheduled Date: ${date}</p>
  `,
    serviceApproved: (serviceName) => `
    <h1>Service Approved!</h1>
    <p>Your service "${serviceName}" has been approved and is now live.</p>
  `,
    serviceRejected: (serviceName, reason) => `
    <h1>Service Needs Attention</h1>
    <p>Your service "${serviceName}" was not approved.</p>
    <p>Reason: ${reason}</p>
  `,
};
//# sourceMappingURL=email.util.js.map