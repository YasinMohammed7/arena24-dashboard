import { useState, useRef, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { verifyCode } from "@/api/services/auth";
import { CustomApiError } from "@/types/auth";

export default function CodeVerificationForm() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const phone = searchParams.get("phone");

  const [code, setCode] = useState(["", "", "", ""]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    // Focus first input on mount
    if (inputRefs.current[0]) {
      inputRefs.current[0].focus();
    }
  }, []);

  const handleCodeChange = (index: number, value: string) => {
    if (value.length > 1) return; // Only allow single digit

    const newCode = [...code];
    newCode[index] = value;
    setCode(newCode);

    // Auto-focus next input
    if (value && index < 3) {
      inputRefs.current[index + 1]?.focus();
    }

    // Auto-submit when all 4 digits are entered
    if (newCode.every((digit) => digit !== "") && index === 3) {
      handleSubmit(newCode.join(""));
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !code[index] && index > 0) {
      // Move to previous input on backspace if current is empty
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text/plain").slice(0, 4);
    if (/^\d{4}$/.test(pastedData)) {
      const newCode = pastedData.split("");
      setCode([...newCode, ...Array(4 - newCode.length).fill("")]);
      inputRefs.current[3]?.focus();
    }
  };

  const handleSubmit = async (codeString: string) => {
    if (!phone) {
      setError(
        "Numărul de telefon nu a fost găsit. Vă rugăm să încercați din nou."
      );
      return;
    }

    setIsLoading(true);
    setError(null);

    try {
      await verifyCode(phone, codeString);
      // Redirect to register page with phone parameter
      navigate(`/register?phone=${phone}`);
    } catch (error) {
      if (error instanceof CustomApiError) {
        setError(error.message);
      } else {
        setError(
          "A apărut o eroare neașteptată. Vă rugăm să încercați din nou."
        );
      }
      // Clear the code on error
      setCode(["", "", "", ""]);
      inputRefs.current[0]?.focus();
    } finally {
      setIsLoading(false);
    }
  };

  const handleManualSubmit = () => {
    const codeString = code.join("");
    if (codeString.length === 4) {
      handleSubmit(codeString);
    }
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-white mb-2">Verificare cod</h2>
        <p className="text-gray-400">
          Introdu codul de 4 cifre trimis prin SMS la {phone}
        </p>
      </div>

      <div className="space-y-4">
        <div className="flex justify-center space-x-3">
          {code.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              maxLength={1}
              value={digit}
              onChange={(e) => handleCodeChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              disabled={isLoading}
              className="w-14 h-14 text-center text-xl font-bold bg-zinc-800 border-2 border-zinc-700 rounded-lg text-white focus:border-white focus:outline-none disabled:opacity-50"
            />
          ))}
        </div>

        {error && (
          <div className="text-red-500 text-sm bg-red-50 border border-red-200 rounded-lg p-3">
            {error}
          </div>
        )}

        <button
          onClick={handleManualSubmit}
          disabled={isLoading || code.join("").length !== 4}
          className="w-full bg-white text-black py-3 rounded-lg font-medium hover:bg-gray-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isLoading ? "Se verifică..." : "Verifică codul"}
        </button>
      </div>
    </div>
  );
}
