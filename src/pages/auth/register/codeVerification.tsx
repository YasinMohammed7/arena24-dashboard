import { useState } from "react";
import AuthIlustration from "../../../components/shared/auth-ilustration";
import CodeVerificationForm from "../../../components/forms/code-verification-form";
import { sendVerificationSMS } from "../../../api/services/auth";
import { CustomApiError } from "../../../types/auth";

export default function CodeVerification() {
  const [isResending, setIsResending] = useState(false);
  const [resendMessage, setResendMessage] = useState<string | null>(null);
  const [resendError, setResendError] = useState<string | null>(null);

  const handleResendCode = async () => {
    // Get phone from URL params
    const urlParams = new URLSearchParams(window.location.search);
    const phone = urlParams.get("phone");

    if (!phone) {
      setResendError(
        "Numărul de telefon nu a fost găsit. Vă rugăm să încercați din nou."
      );
      return;
    }

    setIsResending(true);
    setResendError(null);
    setResendMessage(null);

    try {
      await sendVerificationSMS(phone);
      setResendMessage("Un nou cod de verificare a fost trimis prin SMS!");
    } catch (error) {
      if (error instanceof CustomApiError) {
        setResendError(error.message);
      } else {
        setResendError(
          "A apărut o eroare la trimiterea codului. Vă rugăm să încercați din nou."
        );
      }
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-800 flex items-center justify-center p-4">
      <div className="bg-zinc-900 rounded-3xl shadow-lg w-full max-w-5xl overflow-hidden flex flex-col md:flex-row">
        <AuthIlustration />

        <div className="p-8 md:p-12 flex-1 bg-zinc-900">
          <div className="mt-4 max-w-md mx-auto">
            <CodeVerificationForm />

            {resendMessage && (
              <div className="mt-4 text-green-600 text-sm bg-green-50 border border-green-200 rounded-lg p-3">
                {resendMessage}
              </div>
            )}

            {resendError && (
              <div className="mt-4 text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
                {resendError}
              </div>
            )}

            <div className="mt-8 text-center">
              <p className="text-gray-400">
                Nu ai primit codul?
                <button
                  onClick={handleResendCode}
                  disabled={isResending}
                  className="text-white underline hover:text-gray-300 ml-1 font-medium disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isResending ? "Se trimite..." : "Trimite din nou"}
                </button>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
