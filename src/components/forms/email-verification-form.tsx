import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { emailSchema, type TEmail } from "@/schemas/auth";
import AuthInput from "@/components/shared/auth-input";
import { Mail } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { useSendVerificationEmail } from "@/api/queries/auth";
import { CustomApiError } from "@/types/auth";

export default function EmailVerificationForm() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const { mutateAsync: sendEmail, isPending } = useSendVerificationEmail();

  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm<TEmail>({
    resolver: zodResolver(emailSchema),
    mode: "onChange",
    defaultValues: {
      email: "",
    },
  });

  const onSubmit = async (data: TEmail) => {
    setError(null);

    try {
      await sendEmail(data.email);
      navigate(`/code-verification?email=${encodeURIComponent(data.email)}`);
    } catch (error) {
      if (error instanceof CustomApiError) {
        setError(error.message);
      } else {
        setError(
          "A apărut o eroare neașteptată. Vă rugăm să încercați din nou."
        );
      }
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <AuthInput
          label="Adresa de email"
          type="email"
          name="email"
          register={register}
          error={errors.email?.message}
          icon={<Mail size={20} />}
        />

        {error && (
          <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        <button
          type="submit"
          disabled={isPending}
          className="w-full bg-white text-black py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isPending ? "Se trimite..." : "Trimite codul de verificare"}
        </button>
      </form>
    </div>
  );
}
