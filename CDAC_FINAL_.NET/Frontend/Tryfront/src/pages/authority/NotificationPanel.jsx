import React, { useState, useEffect } from 'react';
import { apiService } from '../../services/apiService';

const NotificationPanel = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    message: '',
    type: 'ALERT',
    priority: 'MEDIUM'
  });

  useEffect(() => {
    loadNotifications();
  }, []);

  const loadNotifications = async () => {
    setLoading(true);
    const result = await apiService.getAllNotifications();
    if (result.success) {
      setNotifications(result.data);
    }
    setLoading(false);
  };

  const sendNotification = async (e) => {
    e.preventDefault();
    const result = await apiService.createNotification(formData);
    if (result.success) {
      loadNotifications();
      setFormData({ title: '', message: '', type: 'ALERT', priority: 'MEDIUM' });
      setShowForm(false);
      alert('Notification sent successfully!');
    } else {
      alert(result.message);
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'HIGH': return '#dc3545';
      case 'MEDIUM': return '#ffc107';
      case 'LOW': return '#28a745';
      default: return '#6c757d';
    }
  };

  const getTypeIcon = (type) => {
    switch (type) {
      case 'ALERT': return '🚨';
      case 'INFO': return 'ℹ️';
      case 'WARNING': return '⚠️';
      case 'EMERGENCY': return '🆘';
      default: return '📢';
    }
  };

  if (loading) return <div className="loading">Loading notifications...</div>;

  return (
    <div className="notification-panel">
      <div className="section-header">
        <h2>Notification Management</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Send New Notification
        </button>
      </div>

      {showForm && (
        <div className="form-modal">
          <div className="form-container">
            <h3>Send Notification</h3>
            <form onSubmit={sendNotification}>
              <div className="form-group">
                <label>Title</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({...formData, title: e.target.value})}
                  required
                />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea
                  value={formData.message}
                  onChange={(e) => setFormData({...formData, message: e.target.value})}
                  rows="4"
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value})}
                  >
                    <option value="ALERT">Alert</option>
                    <option value="INFO">Information</option>
                    <option value="WARNING">Warning</option>
                    <option value="EMERGENCY">Emergency</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({...formData, priority: e.target.value})}
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>
                </div>
              </div>
              <div className="form-actions">
                <button type="submit" className="btn btn-primary">
                  Send Notification
                </button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowForm(false)}>
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="notifications-list">
        <h3>Recent Notifications</h3>
        {notifications.length === 0 ? (
          <div className="empty-state">No notifications sent yet</div>
        ) : (
          <div className="notification-cards">
            {notifications.map(notification => (
              <div key={notification.id} className="notification-card">
                <div className="notification-header">
                  <div className="notification-info">
                    <span className="notification-icon">
                      {getTypeIcon(notification.type)}
                    </span>
                    <h4>{notification.title}</h4>
                  </div>
                  <div className="notification-meta">
                    <span 
                      className="priority-badge"
                      style={{ backgroundColor: getPriorityColor(notification.priority) }}
                    >
                      {notification.priority}
                    </span>
                    <span className="notification-time">
                      {new Date(notification.createdAt).toLocaleString()}
                    </span>
                  </div>
                </div>
                <div className="notification-content">
                  <p>{notification.message}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default NotificationPanel;