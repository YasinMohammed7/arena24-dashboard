import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, { message: "Email is required." })
    .email({ message: "Email must be a valid email." }),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters long." })
    .regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/, {
      message:
        "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).",
    }),
});
export type TLogin = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, { message: "Numele trebuie să aibă cel puțin 2 caractere." }),
    phone: z
      .string()
      .trim()
      .min(1, "Te rugăm să introduci un număr de telefon valid")
      .refine((val) => {
        // Check if it starts with + or is just digits
        const startsWithPlus = val.startsWith("+");
        const restOfNumber = startsWithPlus ? val.slice(1) : val;

        // Only allow digits after the optional +
        if (!/^\d+$/.test(restOfNumber)) {
          return false;
        }

        // Check length of digits (10-20 digits) - any digit can start (including 0)
        return restOfNumber.length >= 10 && restOfNumber.length <= 20;
      }, "Numărul de telefon poate începe cu + urmat de 10-20 cifre."),
    email: z
      .string()
      .email({ message: "Email-ul trebuie să fie valid." })
      .min(1, { message: "Email-ul este obligatoriu." }),
    password: z
      .string()
      .min(8, { message: "Parola trebuie să aibă cel puțin 8 caractere." })
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        {
          message:
            "Parola trebuie să conțină cel puțin o literă mare, o literă mică, o cifră și un caracter special (@$!%*?&).",
        }
      ),
    confirmPassword: z
      .string()
      .min(1, { message: "Confirmarea parolei este obligatorie." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Parolele nu se potrivesc.",
    path: ["confirmPassword"], // Error will be attached to confirmPassword field
  });

export type TRegister = z.infer<typeof registerSchema>;

// Type for API request (without confirmPassword)
export type TRegisterRequest = Omit<TRegister, "confirmPassword">;

export const emailSchema = z.object({
  email: z
    .string()
    .email({ message: "Email-ul trebuie să fie valid." })
    .min(1, { message: "Email-ul este obligatoriu." }),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(1, { message: "Token-ul este obligatoriu." }),
    password: z
      .string()
      .min(8, { message: "Parola trebuie să aibă cel puțin 8 caractere." })
      .regex(
        /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/,
        {
          message:
            "Parola trebuie să conțină cel puțin o literă mare, o literă mică, o cifră și un caracter special (@$!%*?&).",
        }
      ),
    confirmPassword: z
      .string()
      .min(1, { message: "Confirmarea parolei este obligatorie." }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Parolele nu se potrivesc.",
    path: ["confirmPassword"],
  });
export type TEmail = z.infer<typeof emailSchema>;
export type TResetPassword = z.infer<typeof resetPasswordSchema>;
export type TResetPasswordRequest = Omit<TResetPassword, "confirmPassword">;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .email({ message: "Email-ul trebuie să fie valid." })
    .min(1, { message: "Email-ul este obligatoriu." }),
});
export type TForgotPassword = z.infer<typeof forgotPasswordSchema>;
