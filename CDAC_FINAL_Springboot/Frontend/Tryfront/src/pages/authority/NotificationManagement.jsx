import React, { useState } from 'react';
import { apiService } from '../../services/apiService';
import { Send, Megaphone } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

// allows Authority users to send announcements to everyone
const NotificationManagement = () => {
    const { user } = useAuth();
    const [formData, setFormData] = useState({ title: '', message: '' });
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState(false);
    const [error, setError] = useState('');

    // When Authority clicks "Submit"
    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);
        setSuccess(false);
        setError('');

        // Ensure createdBy is a number
        let createdByNum = user && typeof user.userId === 'string' ? parseInt(user.userId) : user.userId;
        if (!createdByNum || isNaN(createdByNum)) {
            setError('Invalid user ID. Please re-login.');
            setSubmitting(false);
            return;
        }

        const notificationData = {
            title: formData.title,
            message: formData.message,
            createdBy: createdByNum
        };

        const result = await apiService.createNotification(notificationData);

        if (result.success) {
            setSuccess(true);
            setFormData({ title: '', message: '' });
            setTimeout(() => setSuccess(false), 5000);
        } else {
            setError('Failed to send. Check your connection.');
        }
        setSubmitting(false);
    };

    return (
        <div className="max-w-2xl mx-auto p-6">
            {/* Header Area */}
            <div className="mb-8">
                <h1 className="text-3xl font-bold flex items-center gap-2">
                    <Megaphone className="text-blue-600" />
                    Send Announcement
                </h1>
                <p className="text-gray-600 mt-2">Send important news or alerts to all devotees.</p>
            </div>

            {/* Form Box */}
            <div className="bg-white border-t-4 border-blue-600 rounded shadow-lg p-6">
                {success && (
                    <div className="bg-green-100 text-green-800 p-4 rounded mb-6 font-bold">
                        Announcement sent to everyone successfully!
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 text-red-800 p-4 rounded mb-6 font-bold">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                    <div>
                        <label className="block font-bold mb-2">Subject / Title</label>
                        <input
                            required
                            type="text"
                            placeholder="e.g. Crowd Warning at Sector 4"
                            className="w-full border p-3 rounded bg-gray-50 focus:bg-white"
                            value={formData.title}
                            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                        />
                    </div>

                    <div>
                        <label className="block font-bold mb-2">Detailed Message</label>
                        <textarea
                            required
                            rows="4"
                            placeholder="Type the full news or instructions here..."
                            className="w-full border p-3 rounded bg-gray-50 focus:bg-white"
                            value={formData.message}
                            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-lg flex items-center justify-center gap-2 text-lg shadow"
                    >
                        <Send size={20} />
                        {submitting ? 'Sending...' : 'Broadcast News Now'}
                    </button>
                </form>
            </div>

            {/* Helpful Note */}
            <div className="mt-8 bg-blue-50 p-4 rounded border-l-4 border-blue-400 text-sm text-blue-800">
                <strong>Note:</strong> These announcements will appear on the Home Page and Devotee Dashboards instantly.
            </div>
        </div>
    );
};

export default NotificationManagement;
