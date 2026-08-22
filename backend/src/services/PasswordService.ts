import bcrypt from "bcryptjs";

export class PasswordService {
  private static readonly SALT_ROUNDS = 12;

  static async hash(password: string): Promise<string> {
    return bcrypt.hash(password, this.SALT_ROUNDS);
  }

  static async compare(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  static validate(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (!password) {
      errors.push("Senha é obrigatória");
      return { valid: false, errors };
    }

    if (password.length < 8) {
      errors.push("Senha deve ter no mínimo 8 caracteres");
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }
}
