import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { profileNickSchema } from "@/lib/profile-nick";
import { setResponseHeader } from "@tanstack/react-start/server";

// Public sign-in: the password is verified by Cloud Auth, not by the application.
// Nick-to-account resolution stays on the server and never returns an email or a user list.
export const signInByNick = createServerFn({ method: "POST" })
  .inputValidator(z.object({ nick: profileNickSchema, password: z.string().min(1).max(128) }).strict())
  .handler(async ({ data }) => {
    setResponseHeader("Cache-Control", "no-store");
    const { authenticateNick } = await import("@/lib/nick-login.server");
    return authenticateNick(data.nick, data.password);
  });