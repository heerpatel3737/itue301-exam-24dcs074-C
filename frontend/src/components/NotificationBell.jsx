import { useEffect, useRef, useState } from "react";
import { Bell, Check, CheckCheck } from "lucide-react";
import {
  loadNotifications,
  saveNotifications,
} from "../utils/notifications";

export default function NotificationBell() {
  const [notifications, setNotifications] = useState(() => loadNotifications());
  const [open, setOpen] = useState(false);
  const containerRef = useRef(null);

  useEffect(() => {
    const sync = () => setNotifications(loadNotifications());
    window.addEventListener("medislot-notifications-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("medislot-notifications-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    const handleEscape = (e) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const markAsRead = (id) => {
    const updated = notifications.map((item) =>
      item.id === id ? { ...item, read: true } : item
    );
    setNotifications(updated);
    saveNotifications(updated);
  };

  const markAllAsRead = () => {
    const updated = notifications.map((item) => ({ ...item, read: true }));
    setNotifications(updated);
    saveNotifications(updated);
  };

  return (
    <div className="notif-wrapper" ref={containerRef}>
      <button
        type="button"
        className="notif-bell-btn"
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        aria-haspopup="true"
        onClick={() => setOpen((prev) => !prev)}
      >
        <Bell size={18} />
        {unreadCount > 0 && (
          <span className="notif-badge" aria-hidden="true">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div
          className="notif-dropdown"
          role="region"
          aria-label="Appointment notifications"
        >
          <div className="notif-header">
            <div>
              <strong>Notifications</strong>
              <span className="notif-subcount">
                {unreadCount} unread
              </span>
            </div>
            {unreadCount > 0 && (
              <button
                type="button"
                className="notif-mark-all"
                onClick={markAllAsRead}
              >
                <CheckCheck size={14} />
                Mark all read
              </button>
            )}
          </div>

          <div className="notif-list">
            {notifications.length === 0 ? (
              <p className="notif-empty">No notifications right now.</p>
            ) : (
              notifications.map((item) => (
                <div
                  key={item.id}
                  className={`notif-item ${item.read ? "read" : "unread"}`}
                >
                  <div className="notif-item-content">
                    <div className="notif-item-title">
                      {!item.read && (
                        <span className="notif-dot" aria-hidden="true" />
                      )}
                      <span>{item.title}</span>
                    </div>
                    <p className="notif-item-msg">{item.message}</p>
                    <span className="notif-item-time">{item.time}</span>
                  </div>

                  {!item.read && (
                    <button
                      type="button"
                      className="notif-read-btn"
                      onClick={() => markAsRead(item.id)}
                      title="Mark as read"
                      aria-label={`Mark ${item.title} as read`}
                    >
                      <Check size={14} />
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
