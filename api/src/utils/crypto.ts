export async function hashPassword(password: string): Promise<string> {
  const enc = new TextEncoder();
  const salt = enc.encode("white-label-salt-123"); 

  const keyMaterial = await crypto.subtle.importKey(
    "raw",
    enc.encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits", "deriveKey"]
  );

  const key = await crypto.subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: salt,
      iterations: 100000,
      hash: "SHA-256"
    },
    keyMaterial,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    true,
    ["sign", "verify"]
  );

  const exported = await crypto.subtle.exportKey("raw", key);
  const hashBuffer = new Uint8Array(exported);
  const hashArray = Array.from(hashBuffer);
  return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
}
