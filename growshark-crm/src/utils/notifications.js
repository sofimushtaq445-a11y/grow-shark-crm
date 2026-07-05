export const addNotification = (title, message) => {
  const notifications =
    JSON.parse(localStorage.getItem("crm_notifications")) || [];

  notifications.unshift({
    id: Date.now(),
    title,
    message,
    time: new Date().toLocaleString(),
  });

  localStorage.setItem(
    "crm_notifications",
    JSON.stringify(notifications)
  );
};

export default addNotification;