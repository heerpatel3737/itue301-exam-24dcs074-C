const STORAGE_KEY = "medislot_notifications";

const DEFAULT_DEMO_NOTIFICATIONS = [
  {
    id: "demo-1",
    title: "Upcoming Clinic Reminder",
    message: "Arrive 10 minutes early for in-person consultations.",
    time: "Today, 08:30 AM",
    read: false,
  },
  {
    id: "demo-2",
    title: "Video Consultation Savings",
    message: "Video visits include an automatic 20% fee discount at booking.",
    time: "Yesterday",
    read: false,
  },
  {
    id: "demo-3",
    title: "Appointment Tracking Ready",
    message: "You can filter or cancel booked visits anytime in My Appointments.",
    time: "2 days ago",
    read: true,
  },
];

export function loadNotifications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(DEFAULT_DEMO_NOTIFICATIONS)
      );
      return DEFAULT_DEMO_NOTIFICATIONS;
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : DEFAULT_DEMO_NOTIFICATIONS;
  } catch {
    return DEFAULT_DEMO_NOTIFICATIONS;
  }
}

export function saveNotifications(list) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage quota errors
  }
}

export function pushNotification({ title, message }) {
  const current = loadNotifications();
  const item = {
    id: `notif-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    title,
    message,
    time: "Just now",
    read: false,
  };
  const updated = [item, ...current].slice(0, 15);
  saveNotifications(updated);
  window.dispatchEvent(new Event("medislot-notifications-updated"));
  return updated;
}
