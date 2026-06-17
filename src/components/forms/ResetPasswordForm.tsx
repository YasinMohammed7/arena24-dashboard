import { resetPasswordSchema, type TResetPassword } from "@/schemas/auth";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useEffect, useState } from "react";
import AuthInput from "../shared/auth-input";
import { Eye, Loader2 } from "lucide-react";
import { useSearchParams } from "react-router-dom";
import { useResetPassword } from "@/api/queries/auth";
import { CustomApiError } from "@/types/auth";

export default function ResetPasswordForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const form = useForm<TResetPassword>({
    resolver: zodResolver(resetPasswordSchema),
    mode: "onChange",
    defaultValues: {
      token: token || "",
      password: "",
      confirmPassword: "",
    },
  });

  const { mutateAsync: resetPassword, isPending } = useResetPassword();

  useEffect(() => {
    if (token) {
      form.setValue("token", token);
    }
  }, [token, form]);

  const onSubmit = async (data: TResetPassword) => {
    try {
      setError(null);
      setSuccess(null);

      // API call expects only token and password (not confirmPassword)
      const resetData = {
        token: data.token,
        password: data.password,
      };

      const result = await resetPassword(resetData);
      setSuccess(result.message || "Parola a fost resetată cu succes!");

      // Redirect to login after 2 seconds
      //   setTimeout(() => {
      //     navigate("/login");
      //   }, 2000);
    } catch (err) {
      if (err instanceof CustomApiError) {
        setError(err.message);
      } else {
        setError(
          "A apărut o eroare neașteptată. Vă rugăm să încercați din nou."
        );
      }
    }
  };

  return (
    <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
      {/* Success Message */}
      {success && (
        <div className="p-4 bg-green-600/20 border border-green-600/50 text-green-300 rounded-lg">
          <p className="text-sm">{success}</p>
        </div>
      )}

      {/* Error Message */}
      {error && (
        <div className="p-4 bg-red-600/20 border border-red-600/50 text-red-300 rounded-lg">
          <p className="text-sm">{error}</p>
        </div>
      )}

      <AuthInput
        label="Parola"
        type={showPassword ? "text" : "password"}
        register={form.register}
        icon={<Eye />}
        name="password"
        error={form.formState.errors.password?.message}
        onClick={(e) => {
          e.preventDefault();
          setShowPassword(!showPassword);
        }}
      />

      <AuthInput
        label="Confirma parolei"
        type={showConfirmPassword ? "text" : "password"}
        register={form.register}
        icon={<Eye />}
        name="confirmPassword"
        error={form.formState.errors.confirmPassword?.message}
        onClick={(e) => {
          e.preventDefault();
          setShowConfirmPassword(!showConfirmPassword);
        }}
      />

      <button
        type="submit"
        disabled={isPending || success !== null}
        className="w-full py-3 px-4 flex justify-center bg-white hover:bg-gray-200 text-black font-medium rounded-lg transition duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? (
          <>
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
            Se resetează...
          </>
        ) : success ? (
          "Parola resetată cu succes!"
        ) : (
          "Reseteaza Parola"
        )}
      </button>
    </form>
  );
}
