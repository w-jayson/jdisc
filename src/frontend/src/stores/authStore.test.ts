import { describe, expect, it } from "vitest";
import { isSessionExpired, useAuthStore } from "./authStore";

describe("authStore session expiration", () => {
  it("treats null or missing token as expired", () => {
    expect(isSessionExpired(null)).toBe(true);
    expect(
      isSessionExpired({
        accessToken: "",
        expiresAt: new Date(Date.now() + 3600_000).toISOString(),
        userId: "u1",
        displayName: "Test",
      })
    ).toBe(true);
  });

  it("treats past or invalid expiresAt as expired", () => {
    const now = Date.parse("2026-11-30T21:00:00Z");
    expect(
      isSessionExpired(
        {
          accessToken: "jwt",
          expiresAt: "2026-11-25T20:46:01Z",
          userId: "u1",
          displayName: "Test",
        },
        now
      )
    ).toBe(true);

    expect(
      isSessionExpired(
        {
          accessToken: "jwt",
          expiresAt: "not-a-date",
          userId: "u1",
          displayName: "Test",
        },
        now
      )
    ).toBe(true);
  });

  it("treats future expiresAt beyond skew as valid", () => {
    const now = Date.parse("2026-11-30T21:00:00Z");
    expect(
      isSessionExpired(
        {
          accessToken: "jwt",
          expiresAt: "2026-12-07T21:00:00Z",
          userId: "u1",
          displayName: "Test",
        },
        now
      )
    ).toBe(false);
  });

  it("clears session and sets notice on expireSession", async () => {
    await useAuthStore.getState().setSession({
      accessToken: "jwt",
      expiresAt: "2026-12-07T21:00:00Z",
      userId: "u1",
      displayName: "Test",
    });
    expect(useAuthStore.getState().session?.userId).toBe("u1");

    await useAuthStore
      .getState()
      .expireSession("Sua sessão expirou. Faça login novamente.");

    expect(useAuthStore.getState().session).toBeNull();
    expect(useAuthStore.getState().sessionNotice).toBe(
      "Sua sessão expirou. Faça login novamente."
    );
  });
});
