const BASE_URL = '/api';

function getToken() {
  return localStorage.getItem('classpet_token');
}

async function request(path, options = {}) {
  const token = getToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers,
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    const error = new Error(data.error || `Request failed: ${res.status}`);
    error.status = res.status;
    throw error;
  }

  return data;
}

export const api = {
  // Auth
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  me: () => request('/auth/me'),
  joinClass: (body) => request('/auth/join-class', { method: 'POST', body: JSON.stringify(body) }),

  // Classes
  getClasses: () => request('/classes'),
  createClass: (body) => request('/classes', { method: 'POST', body: JSON.stringify(body) }),
  getClass: (id) => request(`/classes/${id}`),
  updateClass: (id, body) => request(`/classes/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteClass: (id) => request(`/classes/${id}`, { method: 'DELETE' }),
  regenerateCode: (id) => request(`/classes/${id}/regenerate-code`, { method: 'POST' }),
  getClassStats: (id) => request(`/classes/${id}/stats`),

  // Students
  getStudents: (classId) => request(`/students${classId ? `?class_id=${classId}` : ''}`),
  addStudent: (body) => request('/students', { method: 'POST', body: JSON.stringify(body) }),
  addStudentsBatch: (body) => request('/students/batch', { method: 'POST', body: JSON.stringify(body) }),
  getStudent: (id) => request(`/students/${id}`),
  updateStudent: (id, body) => request(`/students/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteStudent: (id) => request(`/students/${id}`, { method: 'DELETE' }),
  getStudentProfile: (id) => request(`/students/${id}/profile`),

  // Points
  addPoints: (body) => request('/points/add', { method: 'POST', body: JSON.stringify(body) }),
  deductPoints: (body) => request('/points/deduct', { method: 'POST', body: JSON.stringify(body) }),
  getPointLogs: (studentId, type) => request(`/points/logs/${studentId}${type ? `?type=${type}` : ''}`),
  getBehaviorTags: () => request('/points/behavior-tags'),

  // Pets
  getPet: (studentId) => request(`/pets/${studentId}`),
  checkin: () => request('/pets/checkin', { method: 'POST' }),
  interact: () => request('/pets/interact', { method: 'POST' }),

  // Rankings
  getRankingsPoints: (classId) => request(`/rankings/points${classId ? `?class_id=${classId}` : ''}`),
  getRankingsLevel: (classId) => request(`/rankings/level${classId ? `?class_id=${classId}` : ''}`),
  getRankingsProgress: (classId) => request(`/rankings/progress${classId ? `?class_id=${classId}` : ''}`),
};
