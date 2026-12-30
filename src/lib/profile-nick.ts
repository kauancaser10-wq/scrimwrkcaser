import { z } from "zod";
export const profileNickSchema = z.string().trim().toLowerCase().regex(/^[a-z0-9][a-z0-9_.-]{2,31}$/, "Use de 3 a 32 letras, números, ponto, hífen ou sublinhado.");