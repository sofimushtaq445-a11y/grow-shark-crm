import { useEffect, useRef, useCallback, useState } from "react";

const ALARM_SOUND_URL = "data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVggoKIb2EcCj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHnH8OGXUwgNS5/l76VcFgk+lNHuv3QiBCZxxO3aj0MHE0aS2++0ZRwGMHnF7t2VSwQORI3V78F3JQUnc8Hs2pNNBhFCkNnwxHkpBSV2wevalE0GD0GO1fDGeSsEJnTB7NqVTQYOQY7V8MV5KwQmdMHs2pVNBg5BjtXwxXkrBCZ0wezalU0GDkGO1fDGeSsEJnTB7NqVTQYOQY7V8MV5KwQmdMHs2pVNBg==";

function useMeetingAlarms(meetings) {
  const [activeAlarms, setActiveAlarms] = useState({});
  const timersRef = useRef({});
  const audioRef = useRef(null);

  const playAlarmSound = useCallback(() => {
    try {
      if (audioRef.current) { audioRef.current.pause(); }
      const audio = new Audio(ALARM_SOUND_URL);
      audio.volume = 0.6;
      audio.loop = true;
      audioRef.current = audio;
      audio.play().catch(() => {});
      setTimeout(() => { if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; } }, 30000);
    } catch (e) {}
  }, []);

  const showNotification = useCallback((title, body) => {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification(title, { body, icon: "/logo192.png", badge: "/logo192.png", requireInteraction: true, tag: "meeting-alarm" });
    }
  }, []);

  const dismissAlarm = useCallback((meetingId) => {
    setActiveAlarms((prev) => { const next = { ...prev }; delete next[meetingId]; return next; });
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
  }, []);

  useEffect(() => {
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission();
    }
  }, []);

  useEffect(() => {
    Object.values(timersRef.current).forEach(clearTimeout);
    timersRef.current = {};

    meetings.forEach((meeting) => {
      if (meeting.status !== "Scheduled") return;
      const dateStr = meeting.date || meeting.meetingDate;
      const timeStr = meeting.time || meeting.meetingTime;
      if (!dateStr || !timeStr) return;

      const meetingTime = new Date(`${dateStr}T${timeStr}`);
      if (isNaN(meetingTime.getTime()) || meetingTime <= new Date()) return;

      const reminderMin = parseInt(meeting.reminder) || 15;
      const alarmTime = new Date(meetingTime.getTime() - reminderMin * 60000);
      const now = new Date();
      const delay = alarmTime.getTime() - now.getTime();

      if (delay <= 0) return;

      const id = meeting._id || meeting.id;
      timersRef.current[id] = setTimeout(() => {
        const clientName = meeting.client || meeting.clientName || "Unknown";
        const timeStr2 = meeting.time || meeting.meetingTime;
        showNotification(`🔔 Meeting in ${reminderMin} min!`, `Meeting with ${clientName} at ${timeStr2}`);
        playAlarmSound();
        setActiveAlarms((prev) => ({ ...prev, [id]: { clientName, reminderMin } }));
      }, delay);
    });

    return () => { Object.values(timersRef.current).forEach(clearTimeout); };
  }, [meetings, showNotification, playAlarmSound]);

  return { activeAlarms, dismissAlarm };
}

export default useMeetingAlarms;
