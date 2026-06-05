import { Request, Response, NextFunction } from 'express';
import { detectPII } from '../services/nvidia';

export const piiFilterMiddleware = async (req: Request, res: Response, next: NextFunction) => {
  if (req.body.text) {
    const result = await detectPII(req.body.text);
    if (result.containsSensitiveData) {
      req.body.text = result.redactedText;
    }
  }
  next();
};
