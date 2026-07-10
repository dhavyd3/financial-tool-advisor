"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_COOKIE,
  ADMIN_SESSION_SECONDS,
  adminPassword,
  passwordMatches,
  sessionToken,
} from "@/lib/admin/auth";

/** Handle the dashboard login form. Sets the session cookie on success. */
export async function login(formData: FormData): Promise<void> {
  if (!adminPassword()) redirect("/admin?e=disabled");

  const password = String(formData.get("password") ?? "");
  if (!passwordMatches(password)) redirect("/admin?e=bad");

  (await cookies()).set(ADMIN_COOKIE, sessionToken(), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/admin",
    maxAge: ADMIN_SESSION_SECONDS,
  });
  redirect("/admin");
}

/** Clear the session cookie and return to the login screen. */
export async function logout(): Promise<void> {
  (await cookies()).delete({ name: ADMIN_COOKIE, path: "/admin" });
  redirect("/admin");
}
