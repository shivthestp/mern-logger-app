import express from 'express';
import {
    createOrGetLogs,
    deleteLog,
    getAdminDashboardData
} from '../controllers/logController.js';

const router = express.Router();

// Public Route: User input name and creates/retrieves their logs
router.post('/', createOrGetLogs);

// Admin Route: Secure POST route for admin login (accepts password in body)
router.post('/admin-login', getAdminDashboardData);

// Protected Route: Delete a specific log
router.delete('/:logId', deleteLog); 

export default router;