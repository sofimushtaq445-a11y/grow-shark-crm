import API from "./api";

export const getMeetings = () => API.get("/meetings");

export const createMeeting = (data) => API.post("/meetings", data);

export const updateMeeting = (id, data) => API.put(`/meetings/${id}`, data);

export const deleteMeeting = (id) => API.delete(`/meetings/${id}`);
