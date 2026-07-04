import API from "./api";

export const getNotifications = () => API.get("/notifications");
export const markAllAsRead = () => API.put("/notifications/read");
export const markOneAsRead = (id) => API.put(`/notifications/${id}/read`);
export const deleteNotification = (id) => API.delete(`/notifications/${id}`);
