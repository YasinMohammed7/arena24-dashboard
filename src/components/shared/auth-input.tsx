import type { AuthInputProps } from "@/types/auth";

export default function AuthInput({
  label,
  type,
  value,
  icon,
  error,
  register,
  name,
  onChange,
  onClick,
  maxLength,
  isValid,
  readOnly,
}: AuthInputProps) {
  // Determine border color based on validation state
  const getBorderClass = () => {
    if (error) return "border-red-500";
    if (isValid) return "border-green-500";
    return "border-zinc-700";
  };

  const getFocusClass = () => {
    if (error) return "focus:ring-red-500 focus:border-red-500";
    if (isValid) return "focus:ring-green-500 focus:border-green-500";
    return "focus:ring-white focus:border-zinc-600";
  };

  return (
    <div className="space-y-2">
      <label className="block text-gray-300">{label}</label>
      <div className="relative">
        <div className="absolute inset-y-0 left-3 flex items-center">
          <span className="text-gray-500" onClick={onClick}>
            {icon}
          </span>
        </div>
        <input
          type={type}
          value={value}
          onChange={onChange}
          maxLength={maxLength}
          readOnly={readOnly}
          {...(register && register(name))}
          className={`pl-10 pr-4 py-3 w-full border text-white rounded-lg focus:ring-2 outline-none ${
            readOnly ? "bg-zinc-700 cursor-not-allowed" : "bg-zinc-800"
          } ${getBorderClass()} ${getFocusClass()}`}
        />
      </div>
      {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
    </div>
  );
}
