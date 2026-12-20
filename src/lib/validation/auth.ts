const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(email: string): boolean {
  return EMAIL_REGEX.test(email.trim());
}

export interface RegistrationInput {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export function validateRegistrationInput(
  input: RegistrationInput
): string | null {
  if (!input.firstName.trim()) {
    return "Please enter your first name.";
  }
  if (!input.lastName.trim()) {
    return "Please enter your last name.";
  }
  if (!isValidEmail(input.email)) {
    return "Please enter a valid email address.";
  }
  if (input.password.length < 8) {
    return "Password must be at least 8 characters long.";
  }
  if (input.password !== input.confirmPassword) {
    return "Passwords do not match. Please check and try again.";
  }
  return null;
}
