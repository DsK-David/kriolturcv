import { PasswordService } from "../../services/PasswordService";
import { PhoneService } from "../../services/PhoneService";
import type { AuthRepository } from "./AuthRepository";
import { issueTokens } from "./authFlows";

export class InvalidPhoneError extends Error {
  constructor(public readonly errors: string[]) {
    super("Telefone inválido");
  }
}
export class IncompletePhoneError extends Error {}
export class InvalidPasswordError extends Error {
  constructor(public readonly errors: string[]) {
    super("Senha inválida");
  }
}
export class EmailAlreadyExistsError extends Error {}
export class PhoneAlreadyExistsError extends Error {}

export interface RegisterInput {
  email: string;
  password: string;
  name: string;
  country: string;
  phoneCountryCode?: string;
  phoneNumber?: string;
  expoPushToken?: string;
}

export class RegisterUseCase {
  constructor(private readonly repository: AuthRepository) {}

  async execute(input: RegisterInput) {
    const { email, password, name, country, phoneCountryCode, phoneNumber, expoPushToken } = input;

    if (phoneCountryCode && phoneNumber) {
      const phoneValidation = PhoneService.validate(phoneCountryCode, phoneNumber);
      if (!phoneValidation.valid) {
        throw new InvalidPhoneError(phoneValidation.errors);
      }
    } else if ((phoneCountryCode && !phoneNumber) || (!phoneCountryCode && phoneNumber)) {
      throw new IncompletePhoneError();
    }

    const passwordValidation = PasswordService.validate(password);
    if (!passwordValidation.valid) {
      throw new InvalidPasswordError(passwordValidation.errors);
    }

    if (await this.repository.findByEmail(email)) {
      throw new EmailAlreadyExistsError();
    }

    if (phoneCountryCode && phoneNumber) {
      const normalizedPhone = PhoneService.normalize(phoneNumber);
      if (await this.repository.findByPhone(normalizedPhone, phoneCountryCode)) {
        throw new PhoneAlreadyExistsError();
      }
    }

    const passwordHash = await PasswordService.hash(password);
    const normalizedPhone = phoneNumber ? PhoneService.normalize(phoneNumber) : null;

    // users + user_profiles + refresh_tokens precisam nascer juntos —
    // envolvidos numa transação pra não deixar registros órfãos se qualquer
    // insert falhar no meio do caminho.
    const { userId, ...tokens } = await this.repository.runInTransaction(async (trx) => {
      const userId = await this.repository.createUser(trx, {
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
        name: name.trim(),
        country: country.trim(),
        phone: normalizedPhone,
        phone_country_code: phoneCountryCode || null,
        expo_push_token: expoPushToken || null,
      });
      await this.repository.createUserProfile(trx, userId);
      const tokens = await issueTokens(this.repository, { id: userId, email }, trx);
      return { userId, ...tokens };
    });

    return {
      user: {
        id: userId,
        email,
        name,
        country,
        phoneCountryCode: phoneCountryCode || null,
        phoneNumber: normalizedPhone,
      },
      ...tokens,
    };
  }
}
