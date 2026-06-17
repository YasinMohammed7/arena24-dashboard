import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { phoneSchema, type TPhone } from "@/schemas/auth";
import AuthInput from "@/components/shared/auth-input";
import { Phone } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { sendVerificationSMS } from "@/api/services/auth";
import { CustomApiError } from "@/types/auth";

export default function PhoneVerificationForm() {
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState<string | null>(null);

  const {
    register,
    formState: { errors },
    handleSubmit,
  } = useForm<TPhone>({
    resolver: zodResolver(phoneSchema),
    mode: "onChange",
    defaultValues: {
      phone: "",
    },
  });

  const onSubmit = async (data: TPhone) => {
    setIsLoading(true);
    setError(null);
    setVerificationCode(null);

    try {
      const response = await sendVerificationSMS(data.phone);
      setVerificationCode(
        response.data?.code || "Codul a fost trimis prin SMS"
      );
      // Navigate to code verification page with phone parameter
      navigate(`/code-verification?phone=${data.phone}`);
    } catch (error) {
      if (error instanceof CustomApiError) {
        setError(error.message);
      } else {
        setError(
          "A apărut o eroare neașteptată. Vă rugăm să încercați din nou."
        );
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <AuthInput
          label="Număr de telefon"
          type="tel"
          name="phone"
          register={register}
          error={errors.phone?.message}
          icon={<Phone size={20} />}
          maxLength={20}
        />

        {error && (
          <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        {verificationCode && (
          <div className="text-green-600 text-sm bg-green-50 border border-green-200 rounded-lg p-3">
            <p className="font-medium">Cod de verificare trimis prin SMS!</p>
            <p className="mt-1">{verificationCode}</p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-white text-black py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Se trimite..." : "Trimite codul de verificare"}
        </button>
      </form>
    </div>
  );
}
