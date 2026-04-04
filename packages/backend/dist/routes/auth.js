"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const router = (0, express_1.Router)();
const mockUser = {
    id: '1',
    email: 'demo@example.com',
    name: 'Demo User',
    role: 'admin',
    organizationId: 'org-1',
    avatar: undefined,
    preferences: {
        theme: 'light',
        notifications: {
            email: true,
            push: true,
            slack: false,
        },
    },
    createdAt: new Date(),
    updatedAt: new Date(),
};
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;
        if (email === 'demo@example.com' && password === 'password') {
            const token = jsonwebtoken_1.default.sign({
                userId: mockUser.id,
                email: mockUser.email,
                organizationId: mockUser.organizationId,
                role: mockUser.role
            }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '24h' });
            res.json({
                success: true,
                token,
                user: mockUser,
            });
        }
        else {
            res.status(401).json({
                success: false,
                error: 'Invalid credentials',
            });
        }
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Login failed',
        });
    }
});
router.post('/register', async (req, res) => {
    try {
        const { name, email, password, organizationName } = req.body;
        const token = jsonwebtoken_1.default.sign({
            userId: mockUser.id,
            email: mockUser.email,
            organizationId: mockUser.organizationId,
            role: mockUser.role
        }, process.env.JWT_SECRET || 'your-secret-key', { expiresIn: '24h' });
        res.json({
            success: true,
            token,
            user: mockUser,
        });
    }
    catch (error) {
        res.status(500).json({
            success: false,
            error: error instanceof Error ? error.message : 'Registration failed',
        });
    }
});
router.get('/validate', async (req, res) => {
    try {
        const token = req.headers.authorization?.replace('Bearer ', '');
        if (!token) {
            return res.status(401).json({
                success: false,
                error: 'No token provided',
            });
        }
        const decoded = jsonwebtoken_1.default.verify(token, process.env.JWT_SECRET || 'your-secret-key');
        res.json({
            success: true,
            user: mockUser,
        });
    }
    catch (error) {
        res.status(401).json({
            success: false,
            error: 'Invalid token',
        });
    }
});
exports.default = router;
//# sourceMappingURL=auth.js.map