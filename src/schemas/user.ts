import { z } from "zod";

export const userSchema = z.object({
  id: z.string().uuid(),
  email: z.string().email(),
  name: z.string(),
  phone: z.string(),
  ownerId: z.string().uuid().nullable(),
  isActive: z.boolean(),
  deletedAt: z.string().nullable(),
  createdAt: z.string(),
  updatedAt: z.string(),
  roles: z.array(z.string()),
  permissions: z.array(z.string()),
});

export type TUser = z.infer<typeof userSchema>;
