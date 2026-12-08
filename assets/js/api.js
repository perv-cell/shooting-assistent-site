(() => {
  const API_BASE = window.SHOOTING_API_BASE || "";

  async function request(path, options = {}) {
    const opts = { ...options };
    opts.headers = {
      Accept: "application/json",
      ...(opts.body && !(opts.body instanceof FormData)
        ? { "Content-Type": "application/json" }
        : {}),
      ...opts.headers,
    };
    if (opts.body && typeof opts.body === "object" && !(opts.body instanceof FormData)) {
      opts.body = JSON.stringify(opts.body);
    }
    const res = await fetch(`${API_BASE}${path}`, opts);
    let data = null;
    const text = await res.text();
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      data = { detail: text };
    }
    if (!res.ok) {
      const detail = data?.detail;
      const message =
        typeof detail === "string"
          ? detail
          : Array.isArray(detail)
            ? detail.map((d) => d.msg || JSON.stringify(d)).join("; ")
            : data?.message || `HTTP ${res.status}`;
      const err = new Error(message);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  }

  window.SA = {
    api: {
      health: () => request("/api/health"),
      status: () => request("/api/status"),
      groups: {
        list: () => request("/api/groups"),
        create: (body) => request("/api/groups", { method: "POST", body }),
        summary: (id) => request(`/api/groups/${id}/summary`),
        charts: (id) => request(`/api/groups/${id}/charts`),
        sessions: (id, body) =>
          request(`/api/groups/${id}/sessions`, { method: "POST", body }),
      },
      students: {
        list: (params = {}) => {
          const q = new URLSearchParams();
          if (params.group_id != null && params.group_id !== "") q.set("group_id", params.group_id);
          if (params.search) q.set("search", params.search);
          const qs = q.toString();
          return request(`/api/students${qs ? `?${qs}` : ""}`);
        },
        get: (id) => request(`/api/students/${id}`),
        create: (body) => request("/api/students", { method: "POST", body }),
        update: (id, body) => request(`/api/students/${id}`, { method: "PATCH", body }),
        remove: (id) => request(`/api/students/${id}`, { method: "DELETE" }),
        addRemark: (id, body) =>
          request(`/api/students/${id}/remarks`, { method: "POST", body }),
      },
      sessions: {
        create: (body) => request("/api/sessions", { method: "POST", body }),
        remove: (id) => request(`/api/sessions/${id}`, { method: "DELETE" }),
      },
      catalogs: {
        all: () => request("/api/catalogs"),
        add: (kind, body) => request(`/api/catalogs/${kind}`, { method: "POST", body }),
        remove: (kind, id) => request(`/api/catalogs/${kind}/${id}`, { method: "DELETE" }),
      },
      online: {
        config: (body) => request("/api/online/config", { method: "POST", body }),
        requestAccess: () => request("/api/online/request", { method: "POST", body: {} }),
        status: () => request("/api/online/status"),
        activate: (access_key) =>
          request("/api/online/activate", { method: "POST", body: { access_key } }),
        logout: () => request("/api/online/logout", { method: "POST", body: {} }),
      },
      sync: () => request("/api/sync", { method: "POST", body: {} }),
    },
  };
})();
