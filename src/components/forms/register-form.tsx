import { Eye, Loader2, Mail, Phone, User } from "lucide-react";
import AuthInput from "../shared/auth-input";
import { useState, useRef, useEffect } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  registerSchema,
  type TRegister,
  type TRegisterRequest,
} from "@/schemas/auth";
import { useRegisterUser } from "@/api/queries/auth";

export default function RegisterForm() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const [searchParams] = useSearchParams();
  const phone = searchParams.get("phone");

  const form = useForm<TRegister>({
    resolver: zodResolver(registerSchema),
    mode: "onChange", // Enable real-time validation
    defaultValues: {
      name: "",
      phone: phone || "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  // Set phone when component mounts if it's available in URL params
  useEffect(() => {
    if (phone) {
      form.setValue("phone", phone);
    }
  }, [phone, form]);

  // Watch the phone field to determine if it's valid (not empty and no errors)
  const phoneValue = form.watch("phone");
  const isPhoneValid =
    phoneValue && phoneValue.trim().length > 0 && !form.formState.errors.phone;

  const { mutateAsync: registerUser, isPending, error } = useRegisterUser();

  const navigate = useNavigate();

  // Cleanup timeout on component unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  async function onSubmit(values: TRegister) {
    try {
      // Exclude confirmPassword from API request
      const { confirmPassword, ...requestData } = values;

      setSuccessMessage(null); // Clear previous messages
      const response = await registerUser(requestData as TRegisterRequest);

      if (response.status === 201) {
        setSuccessMessage(
          "Contul a fost creat cu succes! Vei fi redirecționat către pagina de login."
        );
        form.reset();

        // Clear any existing timeout
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        // Navigate to login after 2 seconds
        timeoutRef.current = setTimeout(() => {
          navigate("/login");
        }, 2000);
      }
    } catch (error) {
      console.log(error);
      setSuccessMessage(null); // Clear success message if error occurs

      // Clear any pending timeout if error occurs
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
        timeoutRef.current = null;
      }
    }
  }

  return (
    <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
      {error && (
        <div className="bg-red-500 text-white p-3 rounded-lg text-center">
          {error.message}
        </div>
      )}

      {successMessage && (
        <div className="bg-green-500 text-white p-3 rounded-lg text-center">
          {successMessage}
        </div>
      )}

      <AuthInput
        label="Număr de telefon"
        type="tel"
        register={form.register}
        name="phone"
        icon={<Phone />}
        error={form.formState.errors.phone?.message}
        maxLength={20}
        isValid={isPhoneValid || false}
        readOnly={true}
      />

      <AuthInput
        label="Numele"
        type="text"
        register={form.register}
        name="name"
        icon={<User />}
        error={form.formState.errors.name?.message}
      />

      <AuthInput
        label="Email"
        type="email"
        register={form.register}
        name="email"
        icon={<Mail />}
        error={form.formState.errors.email?.message}
      />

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
        disabled={isPending}
        className="w-full py-3 px-4 flex justify-center bg-white hover:bg-gray-200 text-black font-medium rounded-lg transition duration-200"
      >
        {isPending ? (
          <Loader2 className="mr-2 h-5 w-5 animate-spin" />
        ) : (
          "Înregistrează-te"
        )}
      </button>
    </form>
  );
}
