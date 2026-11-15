// Podpis JWT RS256 dla API Enable Banking. WebCrypto: działa w Deno (Edge Functions) i w Node (testy).
const koder = new TextEncoder();

function base64url(dane: Uint8Array): string {
  let s = '';
  for (const b of dane) s += String.fromCharCode(b);
  return btoa(s).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}

function pemNaDer(pem: string): Uint8Array {
  const czysty = pem.replaceAll('\\n', '\n').replace(/-----[A-Z ]+-----/g, '').replace(/\s+/g, '');
  return Uint8Array.from(atob(czysty), (c) => c.charCodeAt(0));
}

const czesc = (o: object): string => base64url(koder.encode(JSON.stringify(o)));

export async function podpiszJwt(appId: string, pem: string, teraz: number = Math.floor(Date.now() / 1000)): Promise<string> {
  const klucz = await crypto.subtle.importKey('pkcs8', pemNaDer(pem), { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['sign']);
  const dane = `${czesc({ typ: 'JWT', alg: 'RS256', kid: appId })}.${czesc({ iss: 'enablebanking.com', aud: 'api.enablebanking.com', iat: teraz, exp: teraz + 3600 })}`;
  const podpis = new Uint8Array(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', klucz, koder.encode(dane)));
  return `${dane}.${base64url(podpis)}`;
}
