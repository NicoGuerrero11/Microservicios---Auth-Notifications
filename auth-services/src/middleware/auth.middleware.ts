import jwt, { JwtPayload } from 'jsonwebtoken';
import { Request, Response, NextFunction } from 'express';
import { db } from '../db/index.js';
import { users } from '../db/schema.js';
import { eq } from 'drizzle-orm';
import { BadRequestError, NotFoundError } from '../errors.js'

const JWT_SECRET = process.env.JWT_SECRET;
if (!JWT_SECRET) {
    throw new BadRequestError("jwt key is not set")
}
export const authMiddleware = async (req: Request, res: Response, next: NextFunction) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Authorization header missing or malformed' });
    }
    const token = authHeader.split(' ')[1];
    if (!token) {
        throw new BadRequestError('Invalid token format');
    }
    try {
        const verifyToken = jwt.verify(token, JWT_SECRET!) as JwtPayload;

        const result = await db
            .select({
                id: users.id,
                email: users.email,
                isAdmin: users.is_admin,
            })
            .from(users)
            .where(eq(users.id, verifyToken.id))
            .limit(1);

        const user = result[0];
        if (!user) {
            throw new NotFoundError('User not found');
        }

        req.user = user;
        next();
    } catch (err) {
        throw new BadRequestError('Invalid or expired token');
    }

}

