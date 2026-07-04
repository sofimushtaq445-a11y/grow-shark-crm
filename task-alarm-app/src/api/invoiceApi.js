import API from "./api";

export const getInvoices = () => API.get("/invoices");

export const createInvoice = (data) => API.post("/invoices", data);

export const getInvoiceById = (id) => API.get(`/invoices/${id}`);

export const deleteInvoice = (id) => API.delete(`/invoices/${id}`);
