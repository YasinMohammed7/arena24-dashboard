import { toast } from "sonner";
import { CustomApiError } from "@/types/auth";

export function showErrorToast(error: unknown, fallbackMessage: string) {
  if (error instanceof CustomApiError) {
    toast.error(error.message);
  } else if (error instanceof Error) {
    toast.error(error.message);
  } else {
    toast.error(fallbackMessage);
  }
}
