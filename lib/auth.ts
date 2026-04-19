import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

const secretKey = "super-secret-optrafi-development-key";
const key = new TextEncoder().encode(secretKey);

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("24h")
    .sign(key);
}

export async function decrypt(token: string) {
  try {
    const { payload } = await jwtVerify(token, key, {
      algorithms: ["HS256"],
    });
    return payload;
  } catch (error) {
    return null;
  }
}

export async function getSession() {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get("optrafi_session")?.value;
  if (!sessionToken) return null;
  
  return await decrypt(sessionToken);
}

export async function setSession(userId: string) {
  const expires = new Date(Date.now() + 24 * 60 * 60 * 1000); // 24 hours
  const sessionToken = await encrypt({ userId, expires });
  
  const cookieStore = await cookies();
  cookieStore.set("optrafi_session", sessionToken, {
    expires,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
}

export async function logoutUser() {
  const cookieStore = await cookies();
  cookieStore.set("optrafi_session", "", {
    expires: new Date(0),
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
  });
}
