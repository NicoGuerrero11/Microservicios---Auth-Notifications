import Router from 'express';
import { register, login, getMe } from './auth.controller.js';
import { validate } from '../../middleware/validate.middleware.js';
import { RegisterSchema, LoginSchema } from './schema.js';
import { authMiddleware } from '../../middleware/auth.middleware.js';

const router = Router()

router.post('/register', validate(RegisterSchema), register)
router.post('/login', validate(LoginSchema), login)
router.get('/me', authMiddleware, getMe)

export default router
