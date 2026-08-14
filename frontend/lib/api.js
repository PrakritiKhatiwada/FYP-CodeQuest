const BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3001/api";
const TOKEN_KEY = "cq_token";

export function getToken() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(TOKEN_KEY);
}

export function setToken(token) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(TOKEN_KEY, token);
}

export function clearToken() {
  if (typeof window === "undefined") return;
  window.localStorage.removeItem(TOKEN_KEY);
}

async function request(path, options = {}) {
  const token = getToken();
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options.headers || {}),
    },
  });
  if (res.status === 401) {
    clearToken();
  }
  if (!res.ok) {
    let message = `API ${path} failed: ${res.status}`;
    try {
      const body = await res.json();
      if (body?.message) message = Array.isArray(body.message) ? body.message.join(", ") : body.message;
    } catch {
      // ignore non-JSON error bodies
    }
    const err = new Error(message);
    err.status = res.status;
    throw err;
  }
  return res.json();
}

export const api = {
  // Auth
  register: (name, email, password) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ name, email, password }) }),
  login: (email, password) => request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),
  logout: () => request("/auth/logout", { method: "POST" }),
  me: () => request("/auth/me"),
  forgotPassword: (email) =>
    request("/auth/forgot-password", { method: "POST", body: JSON.stringify({ email }) }),
  resetPassword: (token, password) =>
    request("/auth/reset-password", { method: "POST", body: JSON.stringify({ token, password }) }),
  changePassword: (currentPassword, newPassword) =>
    request("/auth/change-password", { method: "POST", body: JSON.stringify({ currentPassword, newPassword }) }),



  // Lessons
  getModules: () => request("/modules"),
  getMeta: () => request("/meta"),
  getLesson: (lessonId) => request(`/lessons/${lessonId}`),
  checkAnswer: (lessonId, qIndex, body) =>
    request(`/lessons/${lessonId}/check/${qIndex}`, { method: "POST", body: JSON.stringify(body) }),

  // Progress
  getProgress: () => request("/progress"),
  completeLesson: (lessonId, earnedXp) =>
    request("/progress/complete-lesson", { method: "POST", body: JSON.stringify({ lessonId, earnedXp }) }),
  loseHeart: () => request("/progress/lose-heart", { method: "POST" }),
  refillHearts: () => request("/progress/refill-hearts", { method: "POST" }),
  resetProgress: () => request("/progress/reset", { method: "POST" }),

  // Social / misc
  getLeaderboard: () => request("/leaderboard"),
  getProfile: () => request("/profile"),
  getQuests: () => request("/quests"),

  // Admin
  adminGetStats: () => request("/admin/stats"),
  adminGetUsers: () => request("/admin/users"),
  adminUpdateUser: (id, body) =>
    request(`/admin/users/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  adminDeleteUser: (id) => request(`/admin/users/${id}`, { method: "DELETE" }),
  adminGetLessons: () => request("/admin/lessons"),
  adminCreateModule: (body) => request("/admin/modules", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateModule: (id, body) =>
    request(`/admin/modules/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }),
  adminDeleteModule: (id) => request(`/admin/modules/${encodeURIComponent(id)}`, { method: "DELETE" }),
  adminCreateLesson: (body) => request("/admin/lessons", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateLesson: (id, body) =>
    request(`/admin/lessons/${encodeURIComponent(id)}`, { method: "PATCH", body: JSON.stringify(body) }),
  adminDeleteLesson: (id) => request(`/admin/lessons/${encodeURIComponent(id)}`, { method: "DELETE" }),
  adminGetQuestions: (lessonId) => request(`/admin/questions?lessonId=${encodeURIComponent(lessonId)}`),
  adminCreateQuestion: (body) => request("/admin/questions", { method: "POST", body: JSON.stringify(body) }),
  adminUpdateQuestion: (id, body) =>
    request(`/admin/questions/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
  adminDeleteQuestion: (id) => request(`/admin/questions/${id}`, { method: "DELETE" }),
  adminReorderQuestions: (lessonId, orderedIds) =>
    request(`/admin/questions/reorder`, {
      method: "PATCH",
      body: JSON.stringify({ lessonId, orderedIds }),
    }),
};