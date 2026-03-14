import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8080/api',
  headers: { 'Content-Type': 'application/json' },
});

// Parents
export const createParent = (data) => api.post('/parents', data);
export const getParents = () => api.get('/parents');
export const getParent = (id) => api.get(`/parents/${id}`);

// Students
export const createStudent = (data) => api.post('/students', data);
export const getStudents = () => api.get('/students');
export const getStudent = (id) => api.get(`/students/${id}`);

// Classes
export const createClass = (data) => api.post('/classes', data);
export const getClasses = (day) => api.get('/classes', { params: day ? { day } : {} });

// Registrations
export const registerStudent = (classId, studentId) =>
  api.post(`/classes/${classId}/register`, { student_id: studentId });
export const cancelRegistration = (id) => api.delete(`/registrations/${id}`);

// Subscriptions
export const createSubscription = (data) => api.post('/subscriptions', data);
export const getSubscription = (id) => api.get(`/subscriptions/${id}`);
export const useSession = (id) => api.patch(`/subscriptions/${id}/use`);
export const getSubscriptions = () => api.get('/subscriptions');

export default api;
