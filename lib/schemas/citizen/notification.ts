import { z } from "zod";
import { Constants } from "@/types/database.types";

export const NotificationTypeSchema = z.enum([
  ...Constants.public.Enums.notification_type,
]);

export type NotificationType = z.infer<typeof NotificationTypeSchema>;

export const NotificationRowSchema = z.object({
  id: z.string().uuid(),
  user_id: z.string().uuid(),
  type: NotificationTypeSchema.catch("system"),
  title: z.string().max(500),
  body: z.string().max(2000).nullable(),
  is_read: z.boolean(),
  created_at: z.string().datetime({ offset: true }),
});

export type NotificationRow = z.infer<typeof NotificationRowSchema>;
