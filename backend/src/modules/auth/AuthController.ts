import { Request, Response } from "express";
import { AuthRequest } from "../../middleware/authenticate";
import { PhoneService } from "../../services/PhoneService";
import { KnexAuthRepository } from "./AuthRepository";
import { DeleteAccountUseCase, UserNotFoundError as UserNotFoundOnDelete } from "./DeleteAccountUseCase";
import { ForgotPasswordUseCase } from "./ForgotPasswordUseCase";
import {
  AccountBlockedError,
  GoogleAccessTokenInvalidError,
  GoogleIdentityMissingEmailError,
  GoogleLoginUseCase,
  MissingGoogleTokenError,
  UnverifiedGoogleEmailError,
  UserCreationFailedError,
} from "./GoogleLoginUseCase";
import {
  AccountBlockedError as AccountBlockedOnLogin,
  AdminAccessDeniedError,
  InvalidCredentialsError,
  LoginUseCase,
} from "./LoginUseCase";
import { LogoutUseCase } from "./LogoutUseCase";
import {
  InvalidRefreshTokenError,
  RefreshTokenReuseDetectedError,
  RefreshTokenUseCase,
} from "./RefreshTokenUseCase";
import {
  EmailAlreadyExistsError,
  IncompletePhoneError,
  InvalidPasswordError as InvalidPasswordOnRegister,
  InvalidPhoneError,
  PhoneAlreadyExistsError,
  RegisterUseCase,
} from "./RegisterUseCase";
import { InvalidLoginSessionError as InvalidSessionOnResend, ResendLoginOTPUseCase, UserNotFoundError as UserNotFoundOnResend } from "./ResendLoginOTPUseCase";
import { InvalidPasswordError as InvalidPasswordOnReset, InvalidResetCodeError, ResetPasswordUseCase } from "./ResetPasswordUseCase";
import { InvalidPushTokenError, UpdatePushTokenUseCase } from "./UpdatePushTokenUseCase";
import {
  AccountBlockedError as AccountBlockedOnVerify,
  InvalidLoginSessionError as InvalidSessionOnVerify,
  InvalidOTPError,
  UserNotFoundError as UserNotFoundOnVerify,
  VerifyLoginOTPUseCase,
} from "./VerifyLoginOTPUseCase";

// Manual DI: one repository instance, shared by the module's use cases.
const repository = new KnexAuthRepository();
const register = new RegisterUseCase(repository);
const login = new LoginUseCase(repository);
const verifyLoginOTP = new VerifyLoginOTPUseCase(repository);
const resendLoginOTP = new ResendLoginOTPUseCase(repository);
const refreshTokenUseCase = new RefreshTokenUseCase(repository);
const logout = new LogoutUseCase(repository);
const deleteAccount = new DeleteAccountUseCase(repository);
const updatePushToken = new UpdatePushTokenUseCase(repository);
const forgotPassword = new ForgotPasswordUseCase(repository);
const resetPassword = new ResetPasswordUseCase(repository);
const googleLogin = new GoogleLoginUseCase(repository);

/**
 * Interface-adapter layer only: parses `req`/`res`, maps use-case results and
 * errors to HTTP responses. No `db()` import, no business rule lives here —
 * see the use-case classes in this module for that.
 */
export class AuthController {
  static getSupportedCountries(_req: Request, res: Response): void {
    res.json(PhoneService.getSupportedCountries());
  }

  static async register(req: Request, res: Response): Promise<void> {
    try {
      const result = await register.execute(req.body);
      res.status(201).json({ message: "Usuário registrado com sucesso", ...result });
    } catch (error: any) {
      if (error instanceof InvalidPhoneError) {
        res.status(400).json({ error: "Telefone inválido", message: "O número de telefone não é válido", errors: error.errors });
        return;
      }
      if (error instanceof IncompletePhoneError) {
        res.status(400).json({ error: "Dados incompletos", message: "Por favor, forneça tanto o código do país quanto o número de telefone" });
        return;
      }
      if (error instanceof InvalidPasswordOnRegister) {
        res.status(400).json({ error: "Senha inválida", message: "A senha não atende aos requisitos de segurança", errors: error.errors });
        return;
      }
      if (error instanceof EmailAlreadyExistsError) {
        res.status(409).json({ error: "Usuário já existe", message: "Este email já está cadastrado" });
        return;
      }
      if (error instanceof PhoneAlreadyExistsError) {
        res.status(409).json({ error: "Usuário já existe", message: "Este telefone já está cadastrado" });
        return;
      }

      console.error("Erro no registro:", error);
      if (error.code === "SQLITE_CONSTRAINT" || error.code === "ER_DUP_ENTRY") {
        res.status(409).json({ error: "Usuário já existe", message: "Email ou telefone já cadastrado" });
        return;
      }
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao registrar usuário. Por favor, tente novamente.",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const result = await login.execute({ ...req.body, ipAddress: req.ip || "unknown" });

      if (!result.requires2FA) {
        res.status(200).json({ message: "Login realizado com sucesso", user: result.user, accessToken: result.accessToken, refreshToken: result.refreshToken });
        return;
      }

      const { requires2FA, ...challenge } = result;
      res.status(202).json({ requires2FA, message: "Código de verificação enviado por notificação", ...challenge });
    } catch (error) {
      if (error instanceof InvalidCredentialsError) {
        res.status(401).json({ error: "Credenciais inválidas", message: "Email ou senha incorretos" });
        return;
      }
      if (error instanceof AccountBlockedOnLogin) {
        res.status(403).json({ error: "Conta bloqueada", message: "Esta conta está bloqueada. Entre em contato com o suporte." });
        return;
      }
      if (error instanceof AdminAccessDeniedError) {
        res.status(403).json({ error: "Acesso negado", message: "Esta conta não tem acesso ao backoffice" });
        return;
      }
      console.error("Erro no login:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao fazer login" });
    }
  }

  static async verifyOTP(req: Request, res: Response): Promise<void> {
    try {
      const result = await verifyLoginOTP.execute({ ...req.body, ipAddress: req.ip || "unknown" });
      res.status(200).json({ message: "Login realizado com sucesso", ...result });
    } catch (error) {
      if (error instanceof InvalidSessionOnVerify) {
        res.status(401).json({ error: "Sessão de login inválida ou expirada", message: "Refaça o login para obter um novo código" });
        return;
      }
      if (error instanceof InvalidOTPError) {
        res.status(400).json({ error: "Código inválido", message: error.message });
        return;
      }
      if (error instanceof UserNotFoundOnVerify) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }
      if (error instanceof AccountBlockedOnVerify) {
        res.status(403).json({ error: "Conta bloqueada", message: "Esta conta está bloqueada. Entre em contato com o suporte." });
        return;
      }
      console.error("Erro ao verificar OTP:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao verificar código" });
    }
  }

  static async resendOTP(req: Request, res: Response): Promise<void> {
    try {
      const result = await resendLoginOTP.execute(req.body);
      res.status(202).json({ requires2FA: true, message: "Novo código enviado", ...result });
    } catch (error) {
      if (error instanceof InvalidSessionOnResend) {
        res.status(401).json({ error: "Sessão de login inválida ou expirada", message: "Refaça o login para obter um novo código" });
        return;
      }
      if (error instanceof UserNotFoundOnResend) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }
      console.error("Erro ao reenviar OTP:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao reenviar código" });
    }
  }

  static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;
      if (!refreshToken) {
        res.status(400).json({ error: "Token não fornecido" });
        return;
      }

      const tokens = await refreshTokenUseCase.execute(refreshToken);
      res.status(200).json(tokens);
    } catch (error) {
      if (error instanceof RefreshTokenReuseDetectedError) {
        res.status(401).json({
          error: "Refresh token inválido ou expirado",
          message: "Reuso de token detectado — todas as sessões foram encerradas por segurança",
        });
        return;
      }
      if (error instanceof InvalidRefreshTokenError) {
        res.status(401).json({ error: "Refresh token inválido ou expirado" });
        return;
      }
      // Nunca ecoa error.message pro cliente aqui — diferente de outros
      // handlers, este endpoint não é autenticado, então o texto de um erro
      // interno (SQL, etc.) não pode vazar pra fora em nenhum ambiente.
      console.error("Erro ao renovar token:", error);
      res.status(401).json({ error: "Token inválido", message: "Falha ao renovar token" });
    }
  }

  static async logout(req: AuthRequest, res: Response): Promise<void> {
    try {
      await logout.execute(req.body.refreshToken);
      res.status(200).json({ message: "Logout realizado com sucesso" });
    } catch (error) {
      console.error("Erro no logout:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao fazer logout" });
    }
  }

  static async deleteAccount(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }
      await deleteAccount.execute(userId);
      res.status(200).json({ message: "Conta excluída com sucesso" });
    } catch (error) {
      if (error instanceof UserNotFoundOnDelete) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }
      console.error("Erro ao excluir conta:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao excluir conta" });
    }
  }

  static async updatePushToken(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;
      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }
      await updatePushToken.execute({ userId, expoPushToken: req.body.expoPushToken });
      res.status(200).json({ message: "Token de push atualizado com sucesso" });
    } catch (error) {
      if (error instanceof InvalidPushTokenError) {
        res.status(400).json({ error: "Token de push inválido" });
        return;
      }
      console.error("Erro ao atualizar push token:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao atualizar token" });
    }
  }

  static async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;
      if (!email) {
        res.status(400).json({ error: "Email é obrigatório" });
        return;
      }
      const result = await forgotPassword.execute(email);
      res.status(200).json({
        message: "Se o email estiver cadastrado, você receberá um código de recuperação",
        ...result,
      });
    } catch (error) {
      console.error("Erro no forgot password:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao processar solicitação de recuperação de senha" });
    }
  }

  static async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email, code, newPassword } = req.body;
      if (!email || !code || !newPassword) {
        res.status(400).json({ error: "Email, código e nova senha são obrigatórios" });
        return;
      }
      await resetPassword.execute({ email, code, newPassword });
      res.status(200).json({ message: "Senha redefinida com sucesso. Faça login com a nova senha." });
    } catch (error) {
      if (error instanceof InvalidPasswordOnReset) {
        res.status(400).json({ error: "Senha inválida", details: error.errors });
        return;
      }
      if (error instanceof InvalidResetCodeError) {
        res.status(400).json({ error: error.message });
        return;
      }
      console.error("Erro no reset password:", error);
      res.status(500).json({ error: "Erro no servidor", message: "Falha ao redefinir senha" });
    }
  }

  static async googleLogin(req: Request, res: Response): Promise<void> {
    try {
      const result = await googleLogin.execute(req.body);
      const { requires2FA, ...challenge } = result;
      res.status(202).json({ requires2FA, message: "Código de verificação enviado por notificação", ...challenge });
    } catch (error: any) {
      if (error instanceof MissingGoogleTokenError) {
        res.status(400).json({ error: "Token do Google é obrigatório", message: "Forneça o idToken ou accessToken do Google" });
        return;
      }
      if (error instanceof GoogleIdentityMissingEmailError) {
        res.status(400).json({ error: "Token inválido", message: "Não foi possível obter informações do Google" });
        return;
      }
      if (error instanceof UnverifiedGoogleEmailError) {
        res.status(401).json({ error: "Email não verificado", message: "O email da conta Google precisa estar verificado para fazer login" });
        return;
      }
      if (error instanceof GoogleAccessTokenInvalidError) {
        res.status(401).json({ error: "Token do Google inválido", message: "O access token do Google é inválido ou expirou" });
        return;
      }
      if (error instanceof AccountBlockedError) {
        res.status(403).json({ error: "Conta bloqueada", message: "Esta conta está bloqueada. Entre em contato com o suporte." });
        return;
      }
      if (error instanceof UserCreationFailedError) {
        res.status(500).json({ error: "Erro no servidor", message: "Falha ao criar ou buscar usuário" });
        return;
      }

      console.error("Erro no Google Login:", error);
      if (
        error.message?.includes("Token used too late") ||
        error.message?.includes("Invalid token") ||
        error.message?.includes("Wrong number of segments")
      ) {
        res.status(401).json({ error: "Token do Google inválido", message: "O token de autenticação do Google é inválido ou expirou. Tente novamente." });
        return;
      }
      res.status(500).json({ error: "Erro no servidor", message: "Falha no login com Google" });
    }
  }
}
