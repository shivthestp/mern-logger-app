import React, { useState } from 'react';
import axios from 'axios';
import { LogOut, User, Users, Trash2, Shield, Loader2, AlertTriangle, CheckCircle, Table, Grid, Calendar, Clock, MapPin, Globe } from 'lucide-react';

const API_BASE_URL = 'http://localhost:5000/api/logs';

// --- Helper Components: UI Elements (No canvas) ---

const Header = ({ user, view, onLogout }) => (
    <div className="flex justify-between items-center p-4 bg-white border-b border-google-grey shadow-sm sticky top-0 z-10">
        <div className="flex items-center space-x-3">
            <Shield className="w-6 h-6 text-google-blue" />
            <h1 className="text-xl font-semibold text-google-text">
                {view === 'admin' ? 'Admin Dashboard' : `User: ${user}`}
            </h1>
        </div>
        {(view === 'user' || view === 'admin') && (
            <button
                onClick={onLogout}
                className="flex items-center px-4 py-2 bg-google-blue text-white rounded-lg shadow-md hover:bg-blue-600 transition"
            >
                <LogOut className="w-4 h-4 mr-2" />
                Logout
            </button>
        )}
    </div>
);

const MessageBanner = ({ type, message }) => {
    if (!message) return null;
    const icon = type === 'success' ? <CheckCircle className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />;
    const color = type === 'success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700';
    return (
        <div className={`p-3 rounded-lg flex items-center space-x-3 my-4 ${color}`}>
            {icon}
            <span className="font-medium">{message}</span>
        </div>
    );
};

const Loader = () => (
    <div className="flex flex-col items-center justify-center p-10 min-h-[400px]">
        <Loader2 className="w-8 h-8 animate-spin text-google-blue" />
        <p className="mt-3 text-google-text">Loading Data...</p>
    </div>
);

// --- Component: Initial Authentication/Input Screen ---

const AuthScreen = ({ onProceed }) => {
    const [input, setInput] = useState('');
    const [adminPassword, setAdminPassword] = useState('');
    const [isPasswordPrompt, setIsPasswordPrompt] = useState(false);
    const [error, setError] = useState('');

    const handleProceed = () => {
        setError('');
        const trimmedInput = input.trim();

        if (trimmedInput.toLowerCase() === 'admin') {
            setIsPasswordPrompt(true);
        } else if (trimmedInput) {
            // Normal user: no password needed
            onProceed('user', trimmedInput);
        } else {
            setError('Please enter a username or "admin".');
        }
    };

    const handleAdminLogin = () => {
        if (adminPassword) {
            // Admin login: pass password to the main handler
            onProceed('admin', 'Admin', adminPassword); 
        } else {
            setError('Admin password is required.');
        }
    };

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-google-grey p-4">
            <div className="w-full max-w-md bg-white p-8 rounded-xl shadow-2xl border border-gray-200">
                <h2 className="text-2xl font-bold mb-6 text-center text-google-text flex items-center justify-center">
                    <User className="w-6 h-6 mr-2 text-google-blue" /> Logger App Access
                </h2>
                <MessageBanner type="error" message={error} />

                {!isPasswordPrompt ? (
                    <>
                        <input
                            type="text"
                            placeholder="Enter Username or 'admin'"
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            className="w-full p-3 mb-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-google-blue focus:border-google-blue outline-none"
                            onKeyPress={(e) => e.key === 'Enter' && handleProceed()}
                        />
                        {/* 🌟 UI CHANGE: Default Gray, Hover Blue 🌟 */}
                        <button
                            onClick={handleProceed}
                            className="w-full py-3 bg-gray-200 text-google-text font-semibold rounded-lg shadow-md hover:bg-google-blue hover:text-white transition duration-150"
                        >
                            Proceed
                        </button>
                    </>
                ) : (
                    <>
                        <input
                            type="password"
                            placeholder="Enter Admin Password"
                            value={adminPassword}
                            onChange={(e) => setAdminPassword(e.target.value)}
                            className="w-full p-3 mb-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-google-blue focus:border-google-blue outline-none"
                            onKeyPress={(e) => e.key === 'Enter' && handleAdminLogin()}
                        />
                        {/* 🌟 UI CHANGE: Default Gray, Hover Blue 🌟 */}
                        <button
                            onClick={handleAdminLogin}
                            className="w-full py-3 bg-gray-200 text-google-text font-semibold rounded-lg shadow-md hover:bg-google-blue hover:text-white transition duration-150"
                        >
                            Admin Login
                        </button>
                        <button
                            onClick={() => { setIsPasswordPrompt(false); setInput(''); setError(''); setAdminPassword('');}}
                            className="w-full mt-2 py-2 text-blue hover:text-google-blue transition"
                        >
                            Go Back
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};

// --- User Log Card (Normal User/Card View) ---
const UserLogCard = ({ log, onDelete }) => {
    const formattedDateTime = new Date(log.loginTime).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

    return (
        <div className="bg-white p-5 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition transform hover:-translate-y-0.5">
            <div className="flex justify-between items-start mb-3">
                <div className="text-sm font-semibold text-google-blue flex items-center">
                    <Clock className="w-4 h-4 mr-2" /> {formattedDateTime}
                </div>
                <button
                    onClick={() => onDelete(log._id)}
                    className="p-1 text-red-500 hover:bg-red-50 rounded-full transition"
                    title="Delete Log"
                >
                    <Trash2 className="w-4 h-4" />
                </button>
            </div>
            <div className="space-y-2 text-sm text-google-text">
                <p className="flex items-center"><Globe className="w-4 h-4 mr-2 text-gray-500" /> **IP:** {log.ipAddress}</p>
                <p className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-gray-500" /> **Location:** {log.city}</p>
                <p className="flex items-center"><User className="w-4 h-4 mr-2 text-gray-500" /> **Browser:** {log.browser}</p>
            </div>
            {log.isFirstVisit && (
                <div className="mt-3 text-xs font-medium text-green-600 bg-green-50 p-1.5 rounded-full inline-block px-3">
                    First Visit!
                </div>
            )}
        </div>
    );
};

// --- Normal User Dashboard ---
const UserDashboard = ({ username, logs, message, onLogout, onLogDelete, loading }) => {
    return (
        <div className="min-h-screen bg-google-grey">
            <Header user={username} view="user" onLogout={onLogout} />
            <div className="max-w-6xl mx-auto p-4 md:p-8">
                <MessageBanner type={logs.length > 0 ? 'success' : 'info'} message={message} />

                {loading ? <Loader /> : logs.length === 0 ? (
                    <div className="text-center p-10 bg-white rounded-xl shadow-lg">
                        <p className="text-lg text-google-text">No logs found. Start logging your visits!</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {logs.map(log => (
                            <UserLogCard key={log._id} log={log} onDelete={onLogDelete} />
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
};

// --- Admin Dashboard (Components for Card and Table View) ---

const AdminCard = ({ user }) => {
    const latestLog = user.logs[0];
    return (
        <div className="bg-white p-5 rounded-xl shadow-lg border-l-4 border-google-blue transition hover:shadow-xl">
            <h3 className="text-lg font-bold text-google-blue flex items-center mb-2">
                <Users className="w-5 h-5 mr-2" /> {user.username}
            </h3>
            <div className="text-4xl font-extrabold text-google-text mb-4">
                {user.totalVisits}
            </div>
            <p className="text-sm font-semibold text-gray-500 uppercase">Total Visits</p>
            <div className="mt-4 pt-4 border-t border-gray-100 space-y-2 text-sm text-google-text">
                <p className="flex items-center"><Calendar className="w-4 h-4 mr-2 text-gray-500" /> **Last Visit:** {new Date(latestLog.loginTime).toLocaleString()}</p>
                <p className="flex items-center"><MapPin className="w-4 h-4 mr-2 text-gray-500" /> **First Location:** {user.logs[user.logs.length - 1].city}</p>
            </div>
        </div>
    );
};

const AdminTable = ({ dashboardData }) => (
    <div className="overflow-x-auto bg-white rounded-xl shadow-lg border border-gray-100">
        <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-google-grey">
                <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-google-text uppercase tracking-wider">Username</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-google-text uppercase tracking-wider">Total Visits</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-google-text uppercase tracking-wider">Latest Activity</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-google-text uppercase tracking-wider">Latest Location</th>
                </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
                {dashboardData.map(user => {
                    const latestLog = user.logs[0];
                    return (
                        <tr key={user.username} className="hover:bg-gray-50">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-google-blue">{user.username}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-google-text">{user.totalVisits}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-google-text">
                                {new Date(latestLog.loginTime).toLocaleString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-google-text">
                                {latestLog.city} ({latestLog.ipAddress})
                            </td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    </div>
);

const AdminDashboard = ({ dashboardData, onLogout, loading }) => {
    const [viewMode, setViewMode] = useState('card');

    return (
        <div className="min-h-screen bg-google-grey">
            <Header user="Admin" view="admin" onLogout={onLogout} />
            <div className="max-w-7xl mx-auto p-4 md:p-8">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-bold text-google-text">User Summary ({dashboardData.length})</h2>
                    <div className="flex space-x-2 bg-white rounded-lg p-1 shadow-sm">
                        <button
                            onClick={() => setViewMode('card')}
                            className={`p-2 rounded-lg transition ${viewMode === 'card' ? 'bg-google-blue text-white' : 'text-google-text hover:bg-gray-100'}`}
                            title="Card View"
                        >
                            <Grid className="w-5 h-5" />
                        </button>
                        <button
                            onClick={() => setViewMode('table')}
                            className={`p-2 rounded-lg transition ${viewMode === 'table' ? 'bg-google-blue text-white' : 'text-google-text hover:bg-gray-100'}`}
                            title="Table View"
                        >
                            <Table className="w-5 h-5" />
                        </button>
                    </div>
                </div>

                {loading ? <Loader /> : dashboardData.length === 0 ? (
                     <div className="text-center p-10 bg-white rounded-xl shadow-lg">
                        <p className="text-lg text-google-text">No user data has been logged yet.</p>
                    </div>
                ) : (
                    <div className="mt-4">
                        {viewMode === 'card' ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                                {dashboardData.map(user => (
                                    <AdminCard key={user.username} user={user} />
                                ))}
                            </div>
                        ) : (
                            <AdminTable dashboardData={dashboardData} />
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};


// --- Main App Component (App.jsx) ---
const App = () => {
    const [view, setView] = useState('auth'); // 'auth', 'user', 'admin'
    const [username, setUsername] = useState('');
    const [userLogs, setUserLogs] = useState([]);
    const [adminData, setAdminData] = useState([]);
    const [loading, setLoading] = useState(false);
    const [message, setMessage] = useState('');

    // Updated signature to accept adminPassword
    const handleLoginProceed = async (userType, name, adminPassword = null) => { 
        setMessage('');
        setLoading(true);

        try {
            if (userType === 'user') {
                const response = await axios.post(API_BASE_URL, { username: name });
                setUserLogs(response.data.logs);
                setUsername(name);
                setMessage(response.data.message);
                setView('user');
            } else if (userType === 'admin') {
                // Securely send password in the request body to the new POST endpoint
                const response = await axios.post(
                    `${API_BASE_URL}/admin-login`, 
                    { password: adminPassword }
                ); 
                
                setAdminData(response.data.data);
                setUsername(name);
                setMessage('Admin data loaded successfully.');
                setView('admin');
            }
        } catch (error) {
            console.error(`${userType} login failed:`, error);
            setMessage(error.response?.data?.message || `Failed to connect to ${userType} server.`); 
        } finally {
            setLoading(false);
        }
    };

    const handleLogDelete = async (logId) => {
        setLoading(true);
        try {
            const response = await axios.delete(`${API_BASE_URL}/${logId}`);
            const updatedLogs = userLogs.filter(log => log._id !== logId);
            setUserLogs(updatedLogs);
            setMessage(response.data.message);
        } catch (error) {
            setMessage(error.response?.data?.message || 'Failed to delete log.');
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        setView('auth');
        setUsername('');
        setUserLogs([]);
        setAdminData([]);
        setMessage('');
        setLoading(false);
    };

    const renderContent = () => {
        switch (view) {
            case 'auth':
                return <AuthScreen onProceed={handleLoginProceed} />; 
            case 'user':
                return <UserDashboard username={username} logs={userLogs} message={message} onLogout={handleLogout} onLogDelete={handleLogDelete} loading={loading} />;
            case 'admin':
                return <AdminDashboard dashboardData={adminData} onLogout={handleLogout} loading={loading} />;
            default:
                return <AuthScreen onProceed={handleLoginProceed} />;
        }
    };

    return (
        <div className="font-sans min-h-screen">
            {renderContent()}
        </div>
    );
};

export default App;