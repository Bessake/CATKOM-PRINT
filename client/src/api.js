const BASE = "/api";

async function request(path, options = {}) {
  const res = await fetch(`${BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (res.status === 204) return null;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const message =
      data.error || (data.errors && data.errors.join(", ")) || "Request failed";
    throw new Error(message);
  }
  return data;
}

export const api = {
  getStats: () => request("/stats"),
  getJobs: (status) => request(status ? `/jobs?status=${status}` : "/jobs"),
  createJob: (job) =>
    request("/jobs", { method: "POST", body: JSON.stringify(job) }),
  updateStatus: (id, status) =>
    request(`/jobs/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }),
  deleteJob: (id) => request(`/jobs/${id}`, { method: "DELETE" }),
};
