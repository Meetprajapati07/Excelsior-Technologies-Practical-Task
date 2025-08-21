export const API_Base = import.meta.env.VITE_API_BASE || "http://localhost:3000/api";

export async function getUsers({ query = "", page = 1, limit = 10 }= {}) {
    const url = new URL(`${API_Base}/api/users`);
    if (query) url.searchParams.set("query", query);
    url.searchParams.set("page", page);
    url.searchParams.set("limit", limit);
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to fetch users");
    return res.json();
} 

export async function checkExists({ email, fullname }) {
    const url = new URL(`${API_Base}/api/users/check`);
    if (email) url.searchParams.set("email", email);
    if (fullname) url.searchParams.set("fullname", fullname);
    const res = await fetch(url);
    if (!res.ok) throw new Error("Failed to check user existence");
    return res.json();
}

export async function createUser(FormData) {
    const res = await fetch(`${API_Base}/users`, {
        method: "POST",
        body: FormData,
    });
    const data = await res.json();
    if (!res.ok) throw new Error("Failed to create user");
    return data;
}