export async function api(path, data) {
  const file = data instanceof File;
  const r = await fetch(
    "/api/admin/" + path,
    data === undefined
      ? { cache: "no-store" }
      : {
          method: "POST",
          headers: {
            "X-Studio": "1",
            "Content-Type": file ? data.type : "application/json",
            ...(file ? { "X-File-Name": encodeURIComponent(data.name) } : {}),
          },
          body: file ? data : JSON.stringify(data),
        },
  );
  const result = await r
    .json()
    .catch(() => ({ error: "Unexpected server response." }));
  if (!r.ok || result.error)
    throw Object.assign(new Error(result.error || "Please try again."), {
      status: r.status,
    });
  return result;
}
