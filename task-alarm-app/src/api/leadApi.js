import API from "./api";

export const getLeads = () => API.get("/leads");

export const createLead = (data) => API.post("/leads", data);

export const updateLead = (id, data) => API.put(`/leads/${id}`, data);

export const deleteLead = (id) => API.delete(`/leads/${id}`);

export const convertLead = (id, data) => API.post(`/leads/${id}/convert`, data);

export const getLeadById = (id) => API.get(`/leads/${id}`);

export const addCommunicationLog = (id, data) => API.post(`/leads/${id}/communication`, data);
