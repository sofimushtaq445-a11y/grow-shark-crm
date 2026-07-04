import API from "./api";

export const getComments = (ticketId) => API.get(`/comments/${ticketId}`);
export const addComment = (ticketId, text) => API.post(`/comments/${ticketId}`, { text });
export const deleteComment = (commentId) => API.delete(`/comments/${commentId}`);
