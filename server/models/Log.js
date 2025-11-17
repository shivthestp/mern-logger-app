import mongoose from 'mongoose';

const LogSchema = new mongoose.Schema({
    username: { type: String, required: true, trim: true, lowercase: true },
    ipAddress: { type: String, required: true },
    city: { type: String, required: false },
    browser: { type: String, required: true },
    loginTime: { type: Date, default: Date.now },
    isFirstVisit: { type: Boolean, default: false }
});

const Log = mongoose.model('Log', LogSchema);
export default Log;