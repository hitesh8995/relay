export async function api(path, method = "GET", data) {
    const token = JSON.parse(
        sessionStorage.getItem("relay-session") ?? "null",
    )?.token;
    const res = await fetch("/api" + path, {
        method,
        headers: {
            "Content-Type": "application/json",
            ...(token && { Authorization: "Bearer " + token }),
        },
        body: data === undefined ? undefined : JSON.stringify(data),
    });
    const body = await res.json();
    if (!res.ok) {
        if (res.status === 401 && token)
            window.dispatchEvent(new Event("session-expired"));
        throw Error(body.error || "Request failed");
    }
    return body;
}
