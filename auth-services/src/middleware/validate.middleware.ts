import { z } from 'zod';
import { Request, Response, NextFunction } from 'express';

export const validate = (schema: z.ZodSchema) => (req: Request, res: Response, next: NextFunction) => {
    const result = schema.safeParse(req.body)

    if (!result.success) {
        const error = z.prettifyError(result.error)
        return res.status(400).json({
            message: 'Validation errors',
            errors: error
        });
    };
    req.body = result.data
    next()
}