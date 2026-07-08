import { Eye, EyeOff, Loader2, Mail } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { loginSchema, type TLogin } from "@/schemas/auth";
import AuthInput from "../shared/auth-input";
import { useLoginUser } from "@/api/queries/auth";
import { CustomApiError } from "@/types/auth";
import { useAuth } from "@/hooks/use-auth";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<TLogin>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const { mutateAsync: loginUser, isPending } = useLoginUser();
  const { login: authLogin } = useAuth();

  const navigate = useNavigate();

  async function onSubmit(values: TLogin) {
    setError(null);
    try {
      const response = await loginUser(values);

      // Use auth context to store tokens and user data
      if (response.access_token && response.refresh_token && response.data) {
        authLogin(response.data, response.access_token, response.refresh_token);
      }

      form.reset();
      form.clearErrors();
      navigate("/home");
    } catch (error) {
      if (error instanceof CustomApiError) {
        setError(error.message);
      } else {
        setError(
          "A apărut o eroare neașteptată. Vă rugăm să încercați din nou."
        );
      }
    }
  }

  return (
    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
      {error && (
        <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
          {error}
        </div>
      )}

      <AuthInput
        label="Email"
        type="email"
        icon={<Mail />}
        register={form.register}
        name="email"
        error={form.formState.errors.email?.message}
      />

      <AuthInput
        label="Password"
        type={showPassword ? "text" : "password"}
        icon={showPassword ? <Eye /> : <EyeOff />}
        register={form.register}
        name="password"
        error={form.formState.errors.password?.message}
        onClick={(e) => {
          e.preventDefault();
          setShowPassword(!showPassword);
        }}
      />

      <div className="space-y-2">
        <div className="flex justify-end">
          <Link
            to="/forgot-password"
            className="text-gray-400 hover:text-white text-sm font-medium"
          >
            Forgot Password?
          </Link>
        </div>
      </div>

      <button
        type="submit"
        disabled={isPending}
        className="w-full py-3 px-4 flex justify-center bg-white hover:bg-gray-200 text-black font-medium rounded-lg transition duration-200"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          "Log In"
        )}
      </button>
    </form>
  );
}
