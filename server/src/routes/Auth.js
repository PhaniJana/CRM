import { Router } from 'express';
import { login, bootstrapAdmin } from '../controllers/Auth.js';

const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/bootstrap-admin', bootstrapAdmin);

export default authRouter;