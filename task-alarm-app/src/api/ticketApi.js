import API from "./api";

export const getTickets = (params) => API.get("/tickets", { params });
export const getTicketById = (id) => API.get(`/tickets/${id}`);
export const createTicket = (data) => API.post("/tickets", data);
export const updateTicket = (id, data) => API.put(`/tickets/${id}`, data);
export const updateTicketStatus = (id, data) => API.patch(`/tickets/${id}/status`, data);
export const deleteTicket = (id) => API.delete(`/tickets/${id}`);
export const getTicketStats = () => API.get("/tickets/stats");
