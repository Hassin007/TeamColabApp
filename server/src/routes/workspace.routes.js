import express from 'express';
import { verifyJWT } from '../middleware/auth.middleware.js';
import {
    createWorkspace,
    getMyWorkspaces,
    getWorkspace,
    updateWorkspace,
    deleteWorkspace,
    joinWorkspace
} from '../controllers/workspace.controller.js';

const router = express.Router();

router.use(verifyJWT); 

router.post('/', createWorkspace);
router.get('/', getMyWorkspaces);
router.get('/:id', getWorkspace);
router.patch('/:id', updateWorkspace);
router.delete('/:id', deleteWorkspace);
router.post('/join', joinWorkspace);

export default router;