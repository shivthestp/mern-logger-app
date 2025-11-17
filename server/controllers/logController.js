import Log from '../models/Log.js';
import geoip from 'geoip-lite';

// Helper function to get client IP and browser
const getFootprints = (req) => {
    // IP Address extraction
    const ip = req.headers['x-forwarded-for']?.split(',').shift() || req.socket.remoteAddress;

    // GeoIP lookup
    const geo = geoip.lookup(ip);
    const city = geo ? `${geo.city}, ${geo.country}` : 'Unknown Location';

    // Basic Browser (User Agent) extraction
    const browser = req.headers['user-agent'] || 'Unknown Browser';

    return { ipAddress: ip, city, browser };
};

// POST /api/logs
export const createOrGetLogs = async (req, res) => {
    const { username } = req.body;

    if (!username) {
        return res.status(400).json({ message: 'Username is required.' });
    }

    try {
        const existingLogs = await Log.find({ username: new RegExp(`^${username}$`, 'i') }).sort({ loginTime: -1 });
        const isFirstTime = existingLogs.length === 0;

        const { ipAddress, city, browser } = getFootprints(req);

        await Log.create({
            username,
            ipAddress,
            city,
            browser,
            isFirstVisit: isFirstTime,
        });

        const userLogs = await Log.find({ username: new RegExp(`^${username}$`, 'i') }).sort({ loginTime: -1 });

        if (isFirstTime) {
            return res.status(201).json({
                message: `Welcome, ${username}! Your first visit has been logged.`,
                isFirstTime: true,
                logs: userLogs
            });
        } else {
            return res.status(200).json({
                message: `Welcome back, ${username}! Here are your past logs.`,
                isFirstTime: false,
                logs: userLogs
            });
        }

    } catch (error) {
        console.error('Error in createOrGetLogs:', error);
        res.status(500).json({ message: 'Server error while processing log.', error: error.message });
    }
};


// POST /api/logs/admin-login
export const getAdminDashboardData = async (req, res) => {
    // Password को Request Body से लें
    const { password } = req.body; 

    // .env से match करें - Frontend को password नहीं पता
    if (password !== process.env.ADMIN_PASSWORD) {
        return res.status(401).json({ message: 'Invalid Admin Password.' });
    }

    try {
        const allLogs = await Log.find().sort({ username: 1, loginTime: -1 });

        // Aggregate data for User Count and Card View
        const aggregatedData = allLogs.reduce((acc, log) => {
            const userKey = log.username.toLowerCase();
            if (!acc[userKey]) {
                acc[userKey] = {
                    username: log.username,
                    totalVisits: 0,
                    logs: []
                };
            }
            acc[userKey].totalVisits += 1;
            acc[userKey].logs.push(log);
            return acc;
        }, {});

        const dashboardData = Object.values(aggregatedData);

        res.status(200).json({
            message: 'Admin Dashboard Data retrieved successfully.',
            data: dashboardData,
        });
    } catch (error) {
        console.error('Error in getAdminDashboardData:', error);
        res.status(500).json({ message: 'Server error while fetching admin data.', error: error.message });
    }
};

// DELETE /api/logs/:logId
export const deleteLog = async (req, res) => {
    const { logId } = req.params;

    try {
        const result = await Log.findByIdAndDelete(logId);

        if (!result) {
            return res.status(404).json({ message: 'Log entry not found.' });
        }

        res.status(200).json({ message: 'Log deleted successfully.', deletedLogId: logId });
    } catch (error) {
        console.error('Error in deleteLog:', error);
        res.status(500).json({ message: 'Server error while deleting log.', error: error.message });
    }
};