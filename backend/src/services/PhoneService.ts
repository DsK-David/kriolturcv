/**
 * Serviço para validação de telefones com código de país
 */

interface PhoneValidationResult {
  valid: boolean;
  errors: string[];
}

interface CountryPhoneRule {
  code: string;
  name: string;
  minDigits: number;
  maxDigits: number;
  example: string;
}

export class PhoneService {
  // Regras de validação por código de país
  private static readonly COUNTRY_RULES: Record<string, CountryPhoneRule> = {
    "+238": {
      code: "+238",
      name: "Cabo Verde",
      minDigits: 7,
      maxDigits: 7,
      example: "9991234",
    },
    "+55": {
      code: "+55",
      name: "Brasil",
      minDigits: 10,
      maxDigits: 11,
      example: "(11) 99999-9999",
    },
    "+351": {
      code: "+351",
      name: "Portugal",
      minDigits: 9,
      maxDigits: 9,
      example: "912345678",
    },
    "+1": {
      code: "+1",
      name: "EUA/Canadá",
      minDigits: 10,
      maxDigits: 10,
      example: "(555) 123-4567",
    },
    "+34": {
      code: "+34",
      name: "Espanha",
      minDigits: 9,
      maxDigits: 9,
      example: "612345678",
    },
    "+33": {
      code: "+33",
      name: "França",
      minDigits: 9,
      maxDigits: 9,
      example: "612345678",
    },
  };

  /**
   * Validar telefone com código de país
   */
  static validate(
    countryCode: string,
    phoneNumber: string
  ): PhoneValidationResult {
    const errors: string[] = [];

    // Validar código do país
    if (!countryCode) {
      errors.push("Código do país é obrigatório");
      return { valid: false, errors };
    }

    // Normalizar código do país
    const normalizedCode = countryCode.startsWith("+")
      ? countryCode
      : `+${countryCode}`;

    // Verificar se o código do país é suportado
    const rule = this.COUNTRY_RULES[normalizedCode];
    if (!rule) {
      errors.push(
        `Código do país ${normalizedCode} não é suportado. Códigos suportados: ${Object.keys(
          this.COUNTRY_RULES
        ).join(", ")}`
      );
      return { valid: false, errors };
    }

    // Validar número de telefone
    if (!phoneNumber) {
      errors.push("Número de telefone é obrigatório");
      return { valid: false, errors };
    }

    // Remover caracteres não numéricos
    const cleanNumber = phoneNumber.replace(/\D/g, "");

    // Validar apenas dígitos
    if (!/^\d+$/.test(cleanNumber)) {
      errors.push("Número de telefone deve conter apenas dígitos");
    }

    // Validar quantidade de dígitos
    if (cleanNumber.length < rule.minDigits) {
      errors.push(
        `Número de telefone para ${rule.name} deve ter no mínimo ${rule.minDigits} dígitos. Exemplo: ${rule.example}`
      );
    }

    if (cleanNumber.length > rule.maxDigits) {
      errors.push(
        `Número de telefone para ${rule.name} deve ter no máximo ${rule.maxDigits} dígitos. Exemplo: ${rule.example}`
      );
    }

    return {
      valid: errors.length === 0,
      errors,
    };
  }

  /**
   * Normalizar número de telefone (remover formatação)
   */
  static normalize(phoneNumber: string): string {
    return phoneNumber.replace(/\D/g, "");
  }

  /**
   * Formatar número de telefone completo
   */
  static format(countryCode: string, phoneNumber: string): string {
    const normalizedCode = countryCode.startsWith("+")
      ? countryCode
      : `+${countryCode}`;
    const cleanNumber = this.normalize(phoneNumber);
    return `${normalizedCode}${cleanNumber}`;
  }

  /**
   * Obter lista de códigos de país suportados
   */
  static getSupportedCountries(): CountryPhoneRule[] {
    return Object.values(this.COUNTRY_RULES);
  }

  /**
   * Verificar se dois números são iguais
   */
  static areEqual(
    countryCode1: string,
    phoneNumber1: string,
    countryCode2: string,
    phoneNumber2: string
  ): boolean {
    const full1 = this.format(countryCode1, phoneNumber1);
    const full2 = this.format(countryCode2, phoneNumber2);
    return full1 === full2;
  }
}
