import 'dotenv/config'
import { db } from '../../db/index.js'
import { users } from '../../db/schema.js'
import { eq } from 'drizzle-orm'
import { hash, verify } from 'argon2';
import jwt from 'jsonwebtoken'
import { ConflictError, UnauthorizedError, NotFoundError } from '../../errors.js';
import { RegisterDTO, LoginDTO } from './schema.js';
import { publishNotification } from '../send/send.js';

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new Error('jwt key is not set')
}
export const authService = {
    registerUser: async (data: RegisterDTO) => {
        const { email, password, is_admin } = data;
        const userEmail = await db.query.users.findFirst({
            where: eq(users.email, email)
        });
        if (userEmail) {
            throw new ConflictError('Email is already in use')
        }
        const hashPassword = await hash(password)
        const [newUser] = await db
            .insert(users)
            .values({
                email,
                passwordHash: hashPassword,
                is_admin
            })
            .returning({
                id: users.id,
                email: users.email,
            })

        await publishNotification({
            userId: newUser.id,
            type: 'user.registered',
            email: newUser.email
        })
        return newUser
    },
    loginUser: async (data: LoginDTO) => {
        const { email, password } = data;
        const user = await db.query.users.findFirst({
            where: eq(users.email, email)
        });
        if (!user) {
            throw new NotFoundError('Email or password is incorrect')
        };
        const passwordValid = await verify(user.passwordHash, password)
        if (!passwordValid) {
            throw new UnauthorizedError('Email or password is incorrect')
        };
        const token = jwt.sign(
            { id: user.id },
            JWT_SECRET,
            { expiresIn: '1h' }
        );
        return {
            id: user.id,
            email: user.email,
            token
        }
    }
}

