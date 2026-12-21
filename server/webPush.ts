// Zero-dependency RFC 8291 (aes128gcm) + RFC 8292 (VAPID ES256) Web Push sender
// Uses standard Web Crypto API so it works identically in Node.js 22 and Cloudflare Workers.

export interface PushSubscriptionInput {
  endpoint: string;
  p256dh: string;
  auth: string;
}

export interface VapidConfig {
  publicKey: string;
  privateKey: string;
  subject: string;
}

export function getServiceWorkerScript(): string {
  return `self.addEventListener('push', function (event) {
  var data = {};
  try {
    data = event.data ? event.data.json() : {};
  } catch (e) {
    data = { body: event.data ? event.data.text() : '' };
  }
  var title = data.title || 'Komentar baru di komen.web.id';
  var options = {
    body: data.body || 'Ada komentar baru menunggu persetujuan Anda.',
    tag: data.tag || ('komen-' + (data.domain || 'site')),
    renotify: true,
    data: {
      url: data.url || '/kelola'
    }
  };
  event.waitUntil(self.registration.showNotification(title, options));
});

self.addEventListener('notificationclick', function (event) {
  event.notification.close();
  var targetUrl = (event.notification.data && event.notification.data.url) || '/kelola';
  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function (list) {
      for (var i = 0; i < list.length; i++) {
        var client = list[i];
        if (client.url.indexOf('/kelola') !== -1 && 'focus' in client) {
          return client.navigate(targetUrl).then(function () { return client.focus(); }).catch(function () { return client.focus(); });
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
`;
}

// Reusable plain-JS snippet embedded into the generated Cloudflare Worker
export function getWebPushRuntimeSnippet(): string {
  return `function b64uEncode(bytes) {
  const arr = bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes);
  let bin = "";
  for (let i = 0; i < arr.length; i++) bin += String.fromCharCode(arr[i]);
  return btoa(bin).replace(/\\+/g, "-").replace(/\\//g, "_").replace(/=+$/, "");
}

function b64uDecode(str) {
  const clean = String(str || "").replace(/-/g, "+").replace(/_/g, "/");
  const pad = clean.length % 4 ? "=".repeat(4 - (clean.length % 4)) : "";
  const bin = atob(clean + pad);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function concatBytes(...parts) {
  let len = 0;
  for (const p of parts) len += p.length;
  const out = new Uint8Array(len);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

async function hmacSha256(keyBytes, dataBytes) {
  const key = await crypto.subtle.importKey(
    "raw",
    keyBytes,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  return new Uint8Array(await crypto.subtle.sign("HMAC", key, dataBytes));
}

async function hkdfExpandSingle(salt, ikm, info, length) {
  const prk = await hmacSha256(salt, ikm);
  const infoWithCounter = concatBytes(info, new Uint8Array([1]));
  const okm = await hmacSha256(prk, infoWithCounter);
  return okm.slice(0, length);
}

async function buildVapidAuthHeader(endpoint, publicKeyB64, privateKeyB64, subject) {
  const origin = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const pubBytes = b64uDecode(publicKeyB64);
  if (pubBytes.length !== 65 || pubBytes[0] !== 4) {
    throw new Error("Invalid VAPID public key");
  }
  const x = b64uEncode(pubBytes.slice(1, 33));
  const y = b64uEncode(pubBytes.slice(33, 65));
  const privKey = await crypto.subtle.importKey(
    "jwk",
    { kty: "EC", crv: "P-256", x, y, d: privateKeyB64, key_ops: ["sign"], ext: true },
    { name: "ECDSA", namedCurve: "P-256" },
    false,
    ["sign"]
  );

  const enc = new TextEncoder();
  const headerB64 = b64uEncode(enc.encode(JSON.stringify({ typ: "JWT", alg: "ES256" })));
  const claimsB64 = b64uEncode(enc.encode(JSON.stringify({ aud: origin, exp, sub: subject || "mailto:admin@komen.web.id" })));
  const signingInput = enc.encode(headerB64 + "." + claimsB64);
  const sig = new Uint8Array(await crypto.subtle.sign({ name: "ECDSA", hash: "SHA-256" }, privKey, signingInput));
  return "vapid t=" + headerB64 + "." + claimsB64 + "." + b64uEncode(sig) + ", k=" + publicKeyB64;
}

async function encryptWebPushPayload(payloadObj, p256dhB64, authB64) {
  const enc = new TextEncoder();
  const uaPublicBytes = b64uDecode(p256dhB64);
  const authSecret = b64uDecode(authB64);
  if (uaPublicBytes.length !== 65 || authSecret.length !== 16) {
    throw new Error("Invalid push subscription keys");
  }

  const uaPublicKey = await crypto.subtle.importKey(
    "raw",
    uaPublicBytes,
    { name: "ECDH", namedCurve: "P-256" },
    false,
    []
  );
  const localPair = await crypto.subtle.generateKey(
    { name: "ECDH", namedCurve: "P-256" },
    true,
    ["deriveBits"]
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey("raw", localPair.publicKey));
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: "ECDH", public: uaPublicKey }, localPair.privateKey, 256)
  );

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyInfo = concatBytes(enc.encode("WebPush: info\\0"), uaPublicBytes, asPublicBytes);
  const ikm = await hkdfExpandSingle(authSecret, sharedSecret, keyInfo, 32);
  const cek = await hkdfExpandSingle(salt, ikm, enc.encode("Content-Encoding: aes128gcm\\0"), 16);
  const nonce = await hkdfExpandSingle(salt, ikm, enc.encode("Content-Encoding: nonce\\0"), 12);

  const aesKey = await crypto.subtle.importKey("raw", cek, { name: "AES-GCM" }, false, ["encrypt"]);
  const plaintext = concatBytes(enc.encode(JSON.stringify(payloadObj)), new Uint8Array([2]));
  const ciphertext = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv: nonce }, aesKey, plaintext));

  const rs = new Uint8Array([0, 0, 16, 0]); // 4096 record size
  const idLen = new Uint8Array([asPublicBytes.length]);
  return concatBytes(salt, rs, idLen, asPublicBytes, ciphertext);
}

async function sendSingleWebPush(sub, payloadObj, vapid) {
  const authHeader = await buildVapidAuthHeader(sub.endpoint, vapid.publicKey, vapid.privateKey, vapid.subject);
  const body = await encryptWebPushPayload(payloadObj, sub.p256dh, sub.auth);
  return fetch(sub.endpoint, {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Encoding": "aes128gcm",
      "Content-Type": "application/octet-stream",
      TTL: "86400",
    },
    body,
  });
}`;
}

function b64uEncode(bytes: Uint8Array): string {
  return Buffer.from(bytes).toString('base64url');
}

function b64uDecode(str: string): Uint8Array {
  return new Uint8Array(Buffer.from(String(str || ''), 'base64url'));
}

function concatBytes(...parts: Uint8Array[]): Uint8Array {
  const total = parts.reduce((acc, p) => acc + p.length, 0);
  const out = new Uint8Array(total);
  let offset = 0;
  for (const p of parts) {
    out.set(p, offset);
    offset += p.length;
  }
  return out;
}

async function hmacSha256(keyBytes: Uint8Array, dataBytes: Uint8Array): Promise<Uint8Array> {
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes as BufferSource,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, dataBytes as BufferSource));
}

async function hkdfExpandSingle(
  salt: Uint8Array,
  ikm: Uint8Array,
  info: Uint8Array,
  length: number,
): Promise<Uint8Array> {
  const prk = await hmacSha256(salt, ikm);
  const okm = await hmacSha256(prk, concatBytes(info, new Uint8Array([1])));
  return okm.slice(0, length);
}

async function buildVapidAuthHeader(endpoint: string, vapid: VapidConfig): Promise<string> {
  const origin = new URL(endpoint).origin;
  const exp = Math.floor(Date.now() / 1000) + 12 * 3600;
  const pubBytes = b64uDecode(vapid.publicKey);
  if (pubBytes.length !== 65 || pubBytes[0] !== 4) {
    throw new Error('Invalid VAPID public key');
  }
  const x = b64uEncode(pubBytes.slice(1, 33));
  const y = b64uEncode(pubBytes.slice(33, 65));
  const privKey = await crypto.subtle.importKey(
    'jwk',
    { kty: 'EC', crv: 'P-256', x, y, d: vapid.privateKey, key_ops: ['sign'], ext: true },
    { name: 'ECDSA', namedCurve: 'P-256' },
    false,
    ['sign'],
  );

  const enc = new TextEncoder();
  const headerB64 = b64uEncode(enc.encode(JSON.stringify({ typ: 'JWT', alg: 'ES256' })));
  const claimsB64 = b64uEncode(
    enc.encode(JSON.stringify({ aud: origin, exp, sub: vapid.subject || 'mailto:admin@komen.web.id' })),
  );
  const signingInput = enc.encode(`${headerB64}.${claimsB64}`);
  const sig = new Uint8Array(
    await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privKey, signingInput as BufferSource),
  );
  return `vapid t=${headerB64}.${claimsB64}.${b64uEncode(sig)}, k=${vapid.publicKey}`;
}

export async function sendWebPushNotification(
  sub: PushSubscriptionInput,
  payloadObj: Record<string, unknown>,
  vapid: VapidConfig,
): Promise<Response> {
  const enc = new TextEncoder();
  const uaPublicBytes = b64uDecode(sub.p256dh);
  const authSecret = b64uDecode(sub.auth);
  if (uaPublicBytes.length !== 65 || authSecret.length !== 16) {
    throw new Error('Invalid push subscription keys');
  }

  const uaPublicKey = await crypto.subtle.importKey(
    'raw',
    uaPublicBytes as BufferSource,
    { name: 'ECDH', namedCurve: 'P-256' },
    false,
    [],
  );
  const localPair = await crypto.subtle.generateKey(
    { name: 'ECDH', namedCurve: 'P-256' },
    true,
    ['deriveBits'],
  );
  const asPublicBytes = new Uint8Array(await crypto.subtle.exportKey('raw', localPair.publicKey));
  const sharedSecret = new Uint8Array(
    await crypto.subtle.deriveBits({ name: 'ECDH', public: uaPublicKey }, localPair.privateKey, 256),
  );

  const salt = crypto.getRandomValues(new Uint8Array(16));
  const keyInfo = concatBytes(enc.encode('WebPush: info\0'), uaPublicBytes, asPublicBytes);
  const ikm = await hkdfExpandSingle(authSecret, sharedSecret, keyInfo, 32);
  const cek = await hkdfExpandSingle(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdfExpandSingle(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);

  const aesKey = await crypto.subtle.importKey('raw', cek as BufferSource, { name: 'AES-GCM' }, false, ['encrypt']);
  const plaintext = concatBytes(enc.encode(JSON.stringify(payloadObj)), new Uint8Array([2]));
  const ciphertext = new Uint8Array(
    await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce as BufferSource }, aesKey, plaintext as BufferSource),
  );

  const rs = new Uint8Array([0, 0, 16, 0]);
  const idLen = new Uint8Array([asPublicBytes.length]);
  const body = concatBytes(salt, rs, idLen, asPublicBytes, ciphertext);
  const authHeader = await buildVapidAuthHeader(sub.endpoint, vapid);

  return fetch(sub.endpoint, {
    method: 'POST',
    headers: {
      Authorization: authHeader,
      'Content-Encoding': 'aes128gcm',
      'Content-Type': 'application/octet-stream',
      TTL: '86400',
    },
    body: body as BufferSource,
  });
}
