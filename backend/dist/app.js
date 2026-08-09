"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const helmet_1 = __importDefault(require("helmet"));
const routes_1 = __importDefault(require("./routes"));
const middleware_1 = require("./middleware/middleware");
const app = (0, express_1.default)();
// Body parsing middleware - MUST come before routes
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use((0, cookie_parser_1.default)());
// CORS configuration
app.use((0, cors_1.default)({
    origin: [
        'http://localhost:3000',
        'http://localhost:5173', // Vite default port
        process.env.FRONTEND_URL || 'http://localhost:3000'
    ],
    credentials: true,
}));
// Security middleware (after body parsing)
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false, // Disable for development
}));
// API routes
app.use('/api', routes_1.default);
// 404 handler
app.use((_req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found',
    });
});
// Global error handler
app.use(middleware_1.errorHandler);
exports.default = app;
//# sourceMappingURL=app.js.map