const JWT_COOKIE = "pb-jwt";

export function getJWT(): string | null {
  if (typeof document === "undefined") return null;
  for (const c of document.cookie.split("; ")) {
    const [n, ...v] = c.split("=");
    if (n === JWT_COOKIE) return v.join("=");
  }
  return null;
}

export function setJWT(jwt: string): void {
  const maxAge = 15 * 60;
  const secure = location.protocol === "https:";
  document.cookie = `${JWT_COOKIE}=${jwt}; path=/; max-age=${maxAge}; samesite=lax${secure ? "; secure" : ""}`;
}

export function clearJWT(): void {
  document.cookie = `${JWT_COOKIE}=; path=/; max-age=0; samesite=lax`;
}
