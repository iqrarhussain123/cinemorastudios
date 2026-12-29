import { CompactEncrypt, compactDecrypt, importJWK, base64url } from "jose";

const endpoint = "/api/submit";
const encode = new TextEncoder();
/**
 * Pass the same `attempt` id when retrying one submission, so the server
 * returns the first attempt's answer instead of booking a second meeting.
 * A new attempt — the visitor changing something and submitting again —
 * should pass a new id, or none.
 */
export async function privateForm(
  action: "apply" | "restore" | "book",
  payload: object,
  attempt?: string,
) {
  const signal = AbortSignal.timeout(action === "book" ? 45000 : 18000);
  const options = {
    credentials: "same-origin",
    cache: "no-store",
    redirect: "error",
    signal,
  } as const;
  const config = await fetch(endpoint, options);
  if (!config.ok) throw Error("Cannot open the secure form.");
  const { key, time } = await config.json();
  const publicKey = await importJWK(key, "RSA-OAEP-256");
  const reply = crypto.getRandomValues(new Uint8Array(32));
  const packet = await new CompactEncrypt(
    encode.encode(
      JSON.stringify({
        action,
        payload,
        time,
        reply: base64url.encode(reply),
        ...(attempt ? { nonce: attempt } : {}),
      }),
    ),
  )
    .setProtectedHeader({ alg: "RSA-OAEP-256", enc: "A256GCM" })
    .encrypt(publicKey);
  const response = await fetch(endpoint, {
    ...options,
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ packet }),
  });
  const body = await response.json().catch(() => null);
  if (!body?.packet) {
    if (response.status === 429)
      return {
        ok: false,
        data: { error: "Please wait a minute before trying again." },
      };
    throw Error("Could not confirm your submission.");
  }
  const { plaintext } = await compactDecrypt(body.packet, reply, {
    keyManagementAlgorithms: ["dir"],
    contentEncryptionAlgorithms: ["A256GCM"],
  });
  const data = JSON.parse(new TextDecoder().decode(plaintext));
  return { ok: response.ok, data };
}
