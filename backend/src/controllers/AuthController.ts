import { db } from "../database/connection";
import { PasswordService } from "../services/PasswordService";
import { TokenService } from "../services/TokenService";
import { OTPService } from "../services/OTPService";
import { LoginSessionService } from "../services/LoginSessionService";
import { pushNotificationService } from "../services/PushNotificationService";
import { PhoneService } from "../services/PhoneService";
import { config } from "../config";
import { OAuth2Client } from "google-auth-library";
import { Request, Response } from "express";
import { AuthRequest } from "../middleware/authenticate";
import crypto from "crypto";

const googleClient = new OAuth2Client(config.google.clientId);

interface User {
  id: number;
  email: string;
  phone: string | null;
  phone_country_code: string | null;
  password_hash: string;
  name: string;
  country: string | null;
  avatar_url: string | null;
  email_verified_at: Date | null;
  phone_verified_at: Date | null;
  expo_push_token: string | null;
  role: "user" | "admin";
  blocked_at: Date | null;
  created_at: Date;
  updated_at: Date;
}

export class AuthController {
  static async register(req: Request, res: Response): Promise<void> {
    try {
      console.log("📝 Dados recebidos no registro:", {
        hasPassword: !!req.body.password,
        hasPhone: !!(req.body.phoneCountryCode && req.body.phoneNumber),
      });

      const { email, password, name, country, phoneCountryCode, phoneNumber, expoPushToken } = req.body;

      // Validações básicas
      if (!email || !password || !name || !country) {
        console.log("❌ Campos obrigatórios faltando");
        res.status(400).json({
          error: "Campos obrigatórios faltando",
          message: "Por favor, forneça email, senha, nome e país",
        });
        return;
      }

      // Validar telefone se fornecido
      if (phoneCountryCode && phoneNumber) {
        const phoneValidation = PhoneService.validate(phoneCountryCode, phoneNumber);
        if (!phoneValidation.valid) {
          console.log("❌ Telefone inválido:", phoneValidation.errors);
          res.status(400).json({
            error: "Telefone inválido",
            message: "O número de telefone não é válido",
            errors: phoneValidation.errors,
          });
          return;
        }
      } else if ((phoneCountryCode && !phoneNumber) || (!phoneCountryCode && phoneNumber)) {
        res.status(400).json({
          error: "Dados incompletos",
          message: "Por favor, forneça tanto o código do país quanto o número de telefone",
        });
        return;
      }

      // Validar senha
      const passwordValidation = PasswordService.validate(password);
      if (!passwordValidation.valid) {
        console.log("❌ Senha inválida:", passwordValidation.errors);
        res.status(400).json({
          error: "Senha inválida",
          message: "A senha não atende aos requisitos de segurança",
          errors: passwordValidation.errors,
        });
        return;
      }

      console.log("✅ Senha válida, verificando usuário existente...");

      // Verificar se usuário já existe por email
      let existingUser = await db<User>("users").where({ email }).first();

      if (existingUser) {
        console.log("❌ Email já existe, id:", existingUser.id);
        res.status(409).json({
          error: "Usuário já existe",
          message: "Este email já está cadastrado",
        });
        return;
      }

      // Verificar se telefone já existe (se fornecido)
      if (phoneCountryCode && phoneNumber) {
        const normalizedPhone = PhoneService.normalize(phoneNumber);
        existingUser = await db<User>("users")
          .where({ phone: normalizedPhone, phone_country_code: phoneCountryCode })
          .first();

        if (existingUser) {
          console.log("❌ Telefone já existe, id:", existingUser.id);
          res.status(409).json({
            error: "Usuário já existe",
            message: "Este telefone já está cadastrado",
          });
          return;
        }
      }

      console.log("✅ Usuário não existe, criando...");

      // Criar usuário
      const passwordHash = await PasswordService.hash(password);
      const userData: any = {
        email: email.toLowerCase().trim(),
        password_hash: passwordHash,
        name: name.trim(),
        country: country.trim(),
        phone: phoneNumber ? PhoneService.normalize(phoneNumber) : null,
        phone_country_code: phoneCountryCode || null,
        expo_push_token: expoPushToken || null,
      };

      // users + user_profiles + refresh_tokens precisam nascer juntos —
      // envolvidos numa transação pra não deixar registros órfãos se
      // qualquer insert falhar no meio do caminho.
      const { userId, accessToken, refreshToken } = await db.transaction(
        async (trx) => {
          const [userId] = await trx("users").insert(userData);

          await trx("user_profiles").insert({
            user_id: userId,
            member_since: new Date().toLocaleDateString("pt-BR", {
              month: "long",
              year: "numeric",
            }),
          });

          const accessToken = TokenService.generateAccessToken({ userId, email });
          const refreshToken = TokenService.generateRefreshToken({ userId, email });

          const tokenHash = TokenService.hashToken(refreshToken);
          const expiresAt = new Date();
          expiresAt.setDate(expiresAt.getDate() + 7);

          await trx("refresh_tokens").insert({
            token_hash: tokenHash,
            user_id: userId,
            expires_at: expiresAt,
          });

          return { userId, accessToken, refreshToken };
        }
      );

      console.log("✅ Usuário criado com ID:", userId);

      res.status(201).json({
        message: "Usuário registrado com sucesso",
        user: {
          id: userId,
          email,
          name,
          country,
          phoneCountryCode: phoneCountryCode || null,
          phoneNumber: phoneNumber ? PhoneService.normalize(phoneNumber) : null,
        },
        accessToken,
        refreshToken,
      });

      console.log("✅ Registro concluído com sucesso!");
    } catch (error: any) {
      console.error("❌ Erro no registro:", error);
      console.error("Stack trace:", error.stack);
      
      // Erros de banco de dados
      if (error.code === 'SQLITE_CONSTRAINT' || error.code === 'ER_DUP_ENTRY') {
        res.status(409).json({
          error: "Usuário já existe",
          message: "Email ou telefone já cadastrado",
        });
        return;
      }
      
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao registrar usuário. Por favor, tente novamente.",
        details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      });
    }
  }

  static async login(req: Request, res: Response): Promise<void> {
    try {
      const { email, password, expoPushToken, panel } = req.body;

      // Buscar usuário
      const user = await db<User>("users").where({ email }).first();

      if (!user) {
        // Registrar tentativa falha
        await db("login_attempts").insert({
          email,
          ip_address: req.ip || "unknown",
          successful: false,
        });

        res.status(401).json({
          error: "Credenciais inválidas",
          message: "Email ou senha incorretos",
        });
        return;
      }

      // Verificar senha
      const passwordMatch = await PasswordService.compare(
        password,
        user.password_hash
      );

      if (!passwordMatch) {
        // Registrar tentativa falha
        await db("login_attempts").insert({
          user_id: user.id,
          email,
          ip_address: req.ip || "unknown",
          successful: false,
        });

        res.status(401).json({
          error: "Credenciais inválidas",
          message: "Email ou senha incorretos",
        });
        return;
      }

      if (user.blocked_at) {
        res.status(403).json({
          error: "Conta bloqueada",
          message: "Esta conta está bloqueada. Entre em contato com o suporte.",
        });
        return;
      }

      // O painel admin manda panel="admin" nessa mesma rota (compartilhada
      // com o mobile). Corta aqui, antes do OTP: sem isso, a senha certa de
      // um usuário comum dispara push de 2FA no telefone dele por causa de
      // um login que nunca vai ser aceito no backoffice.
      if (panel === "admin" && user.role !== "admin") {
        res.status(403).json({
          error: "Acesso negado",
          message: "Esta conta não tem acesso ao backoffice",
        });
        return;
      }

      // Atualizar push token se fornecido (antes do 2FA, para que o push do
      // OTP chegue ao dispositivo correto — inclusive no primeiro login)
      await AuthController.updatePushTokenIfChanged(user, expoPushToken);

      // kriolturcv roda com REQUIRE_2FA=false por padrão (ver config/index.ts)
      // — sem isso, emite os tokens direto, sem o passo de OTP por push.
      if (!config.requireTwoFactor) {
        const { accessToken, refreshToken } = await AuthController.issueTokens(user);

        await db("login_attempts").insert({
          user_id: user.id,
          email: user.email,
          ip_address: req.ip || "unknown",
          successful: true,
        });

        res.status(200).json({
          message: "Login realizado com sucesso",
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            phone: user.phone,
            phoneCountryCode: user.phone_country_code,
            phoneNumber: user.phone,
            avatar: user.avatar_url,
            avatarUrl: user.avatar_url,
            role: user.role,
          },
          accessToken,
          refreshToken,
        });
        return;
      }

      // 2FA obrigatório: nunca emitir tokens antes da confirmação do código.
      await AuthController.start2FA(user, res);
    } catch (error) {
      console.error("Erro no login:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao fazer login",
      });
    }
  }

  /**
   * Inicia o fluxo de 2FA para um usuário já autenticado por senha/Google:
   * cria a sessão de login pendente, gera o OTP e envia por push (ou expõe o
   * código em dev via SHOW_DEBUG_OTP). NUNCA emite tokens aqui.
   */
  private static async start2FA(user: User, res: Response): Promise<void> {
    const code = await OTPService.generateOTP(user.id, "login");
    const { token: loginToken, expiresAt } = await LoginSessionService.create(
      user.id
    );

    await AuthController.deliverOTP(user, code, "login");

    res.status(202).json({
      requires2FA: true,
      message: "Código de verificação enviado por notificação",
      loginToken,
      expiresAt: expiresAt.toISOString(),
      email: user.email,
      // Opt-in explícito via SHOW_DEBUG_OTP — nunca baseado em NODE_ENV.
      ...(config.showDebugOtp && { code }),
    });
  }

  /**
   * Entrega um código OTP (login 2FA ou reset de senha) por push notification
   * (Expo). Quando o SMTP for adicionado, o e-mail entra aqui como fallback.
   * Em dev sem push, o código só fica disponível via SHOW_DEBUG_OTP.
   */
  private static async deliverOTP(
    user: User,
    code: string,
    context: "login" | "reset_password"
  ): Promise<void> {
    if (
      user.expo_push_token &&
      pushNotificationService.isValidPushToken(user.expo_push_token)
    ) {
      try {
        await pushNotificationService.sendOTPNotification(
          user.expo_push_token,
          code
        );
        return;
      } catch (error) {
        console.error(`[OTP:${context}] Falha ao enviar push do código:`, error);
      }
    }

    if (config.showDebugOtp) {
      console.log(`[OTP:${context}] (dev) Código para ${user.email}: ${code}`);
    } else {
      console.warn(
        `[OTP:${context}] Usuário id ${user.id} sem push token e sem SMTP configurado — não é possível entregar o código.`
      );
    }
  }

  private static async updatePushTokenIfChanged(
    user: User,
    expoPushToken: string | undefined
  ): Promise<void> {
    if (expoPushToken && expoPushToken !== user.expo_push_token) {
      await db("users").where({ id: user.id }).update({
        expo_push_token: expoPushToken,
      });
    }
  }

  /**
   * Emite access + refresh tokens, salva o refresh token no banco e devolve
   * ambos. Usado por register e verifyOTP (login com 2FA).
   */
  private static async issueTokens(
    user: User
  ): Promise<{ accessToken: string; refreshToken: string }> {
    const accessToken = TokenService.generateAccessToken({
      userId: user.id,
      email: user.email,
    });
    const refreshToken = TokenService.generateRefreshToken({
      userId: user.id,
      email: user.email,
    });

    const tokenHash = TokenService.hashToken(refreshToken);
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await db("refresh_tokens").insert({
      token_hash: tokenHash,
      user_id: user.id,
      expires_at: expiresAt,
    });

    return { accessToken, refreshToken };
  }

  static async verifyOTP(req: Request, res: Response): Promise<void> {
    try {
      const { loginToken, code } = req.body;

      // Sessão de login pendente — garante que o código foi precedido de um
      // password válido e impede enumeração por userId arbitrário.
      const session = await LoginSessionService.validate(loginToken);

      if (!session) {
        res.status(401).json({
          error: "Sessão de login inválida ou expirada",
          message: "Refaça o login para obter um novo código",
        });
        return;
      }

      const verification = await OTPService.verifyOTP(
        session.user_id,
        code,
        "login"
      );

      if (!verification.valid) {
        await OTPService.incrementAttempts(session.user_id, "login");
        res.status(400).json({
          error: "Código inválido",
          message: verification.message,
        });
        return;
      }

      // Buscar usuário
      const user = await db<User>("users").where({ id: session.user_id }).first();

      if (!user) {
        res.status(404).json({
          error: "Usuário não encontrado",
        });
        return;
      }

      // Re-checar bloqueio: a conta pode ter sido bloqueada entre o login e o OTP
      if (user.blocked_at) {
        res.status(403).json({
          error: "Conta bloqueada",
          message: "Esta conta está bloqueada. Entre em contato com o suporte.",
        });
        return;
      }

      // Consumir a sessão de login pendente e emitir os tokens
      await LoginSessionService.useById(session.id);
      const { accessToken, refreshToken } = await AuthController.issueTokens(
        user
      );

      // Registrar tentativa bem-sucedida
      await db("login_attempts").insert({
        user_id: user.id,
        email: user.email,
        ip_address: req.ip || "unknown",
        successful: true,
      });

      res.status(200).json({
        message: "Login realizado com sucesso",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          phone: user.phone,
          phoneCountryCode: user.phone_country_code,
          phoneNumber: user.phone,
          avatar: user.avatar_url,
          avatarUrl: user.avatar_url,
          role: user.role,
        },
        accessToken,
        refreshToken,
      });
    } catch (error) {
      console.error("Erro ao verificar OTP:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao verificar código",
      });
    }
  }

  static async resendOTP(req: Request, res: Response): Promise<void> {
    try {
      const { loginToken } = req.body;

      const session = await LoginSessionService.validate(loginToken);

      if (!session) {
        res.status(401).json({
          error: "Sessão de login inválida ou expirada",
          message: "Refaça o login para obter um novo código",
        });
        return;
      }

      const user = await db<User>("users").where({ id: session.user_id }).first();

      if (!user) {
        res.status(404).json({
          error: "Usuário não encontrado",
        });
        return;
      }

      // Gera novo OTP (o OTPService invalida o anterior do mesmo tipo)
      const code = await OTPService.generateOTP(user.id, "login");
      const expiresAt = await LoginSessionService.extend(session.id);

      await AuthController.deliverOTP(user, code, "login");

      res.status(202).json({
        requires2FA: true,
        message: "Novo código enviado",
        loginToken,
        expiresAt: expiresAt.toISOString(),
        ...(config.showDebugOtp && { code }),
      });
    } catch (error) {
      console.error("Erro ao reenviar OTP:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao reenviar código",
      });
    }
  }

  static async refreshToken(req: Request, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (!refreshToken) {
        res.status(400).json({
          error: "Token não fornecido",
        });
        return;
      }

      // Verificar assinatura/expiração do JWT
      TokenService.verifyRefreshToken(refreshToken);
      const tokenHash = TokenService.hashToken(refreshToken);

      const storedToken = await db("refresh_tokens")
        .where({ token_hash: tokenHash })
        .first();

      if (!storedToken || storedToken.expires_at <= new Date()) {
        res.status(401).json({
          error: "Refresh token inválido ou expirado",
        });
        return;
      }

      if (storedToken.revoked || storedToken.used_at) {
        // Reuso de um token já rotacionado/revogado — provável token
        // roubado ou reaproveitado em paralelo. Derruba todas as sessões
        // do usuário como resposta, mesmo padrão já usado no reset de senha.
        await db("refresh_tokens")
          .where({ user_id: storedToken.user_id })
          .update({ revoked: true });

        res.status(401).json({
          error: "Refresh token inválido ou expirado",
          message:
            "Reuso de token detectado — todas as sessões foram encerradas por segurança",
        });
        return;
      }

      const user = await db<User>("users")
        .where({ id: storedToken.user_id })
        .first();

      if (!user || user.blocked_at) {
        res.status(401).json({
          error: "Refresh token inválido ou expirado",
        });
        return;
      }

      // Rotação: o token atual só pode ser trocado uma vez.
      await db("refresh_tokens")
        .where({ id: storedToken.id })
        .update({ used_at: new Date(), revoked: true });

      const { accessToken, refreshToken: newRefreshToken } =
        await AuthController.issueTokens(user);

      res.status(200).json({
        accessToken,
        refreshToken: newRefreshToken,
      });
    } catch (error) {
      console.error("Erro ao renovar token:", error);
      res.status(401).json({
        error: "Token inválido",
        // O detalhe fica só no log: pode conter SQL e dados internos.
        message: "Falha ao renovar token",
      });
    }
  }

  static async logout(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { refreshToken } = req.body;

      if (refreshToken) {
        const tokenHash = TokenService.hashToken(refreshToken);
        await db("refresh_tokens")
          .where({ token_hash: tokenHash })
          .update({ revoked: true });
      }

      res.status(200).json({
        message: "Logout realizado com sucesso",
      });
    } catch (error) {
      console.error("Erro no logout:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao fazer logout",
      });
    }
  }

  /**
   * Exclui permanentemente a conta do usuário autenticado.
   * As tabelas relacionadas (favorites, refresh_tokens, subscriptions, etc.)
   * têm onDelete CASCADE nas FKs para user_id, então são limpas automaticamente.
   */
  static async deleteAccount(req: AuthRequest, res: Response): Promise<void> {
    try {
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({ error: "Não autenticado" });
        return;
      }

      const deletedCount = await db("users").where({ id: userId }).del();

      if (deletedCount === 0) {
        res.status(404).json({ error: "Usuário não encontrado" });
        return;
      }

      res.status(200).json({
        message: "Conta excluída com sucesso",
      });
    } catch (error) {
      console.error("Erro ao excluir conta:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao excluir conta",
      });
    }
  }

  static async updatePushToken(req: AuthRequest, res: Response): Promise<void> {
    try {
      const { expoPushToken } = req.body;
      const userId = req.user?.userId;

      if (!userId) {
        res.status(401).json({
          error: "Não autenticado",
        });
        return;
      }

      if (!pushNotificationService.isValidPushToken(expoPushToken)) {
        res.status(400).json({
          error: "Token de push inválido",
        });
        return;
      }

      await db("users").where({ id: userId }).update({
        expo_push_token: expoPushToken,
      });

      res.status(200).json({
        message: "Token de push atualizado com sucesso",
      });
    } catch (error) {
      console.error("Erro ao atualizar push token:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao atualizar token",
      });
    }
  }

  static async forgotPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email } = req.body;

      if (!email) {
        res.status(400).json({
          error: "Email é obrigatório",
        });
        return;
      }

      const user = await db("users").where({ email: email.toLowerCase() }).first();

      // Sempre retorna sucesso para não revelar se o email existe
      if (!user) {
        console.log("⚠️ Forgot password: email não encontrado");
        res.status(200).json({
          message: "Se o email estiver cadastrado, você receberá um código de recuperação",
        });
        return;
      }

      const code = await OTPService.generateOTP(user.id, "reset_password");

      await AuthController.deliverOTP(user, code, "reset_password");

      res.status(200).json({
        message: "Se o email estiver cadastrado, você receberá um código de recuperação",
        // Opt-in explícito, nunca baseado na ausência de NODE_ENV=production
        // (um NODE_ENV mal configurado em prod não deve vazar o código).
        ...(config.showDebugOtp && { code, userId: user.id }),
      });
    } catch (error) {
      console.error("Erro no forgot password:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao processar solicitação de recuperação de senha",
      });
    }
  }

  static async resetPassword(req: Request, res: Response): Promise<void> {
    try {
      const { email, code, newPassword } = req.body;

      if (!email || !code || !newPassword) {
        res.status(400).json({
          error: "Email, código e nova senha são obrigatórios",
        });
        return;
      }

      // Validar nova senha
      const passwordValidation = PasswordService.validate(newPassword);
      if (!passwordValidation.valid) {
        res.status(400).json({
          error: "Senha inválida",
          details: passwordValidation.errors,
        });
        return;
      }

      const user = await db("users").where({ email: email.toLowerCase() }).first();

      if (!user) {
        res.status(400).json({
          error: "Código inválido ou expirado",
        });
        return;
      }

      // Verificar OTP
      const otpResult = await OTPService.verifyOTP(user.id, code, "reset_password");

      if (!otpResult.valid) {
        await OTPService.incrementAttempts(user.id, "reset_password");
        res.status(400).json({
          error: otpResult.message || "Código inválido ou expirado",
        });
        return;
      }

      // Atualizar senha
      const hashedPassword = await PasswordService.hash(newPassword);
      await db("users").where({ id: user.id }).update({
        password_hash: hashedPassword,
        updated_at: new Date(),
      });

      // Revogar todos os refresh tokens do usuário (forçar novo login)
      await db("refresh_tokens")
        .where({ user_id: user.id })
        .update({ revoked: true });

      console.log(`✅ Senha redefinida com sucesso, id: ${user.id}`);

      res.status(200).json({
        message: "Senha redefinida com sucesso. Faça login com a nova senha.",
      });
    } catch (error) {
      console.error("Erro no reset password:", error);
      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha ao redefinir senha",
      });
    }
  }

  /**
   * Login/Registro via Google OAuth
   * Recebe o idToken do Google, verifica, e cria ou loga o usuário
   */
  static async googleLogin(req: Request, res: Response): Promise<void> {
    try {
      const { idToken, accessToken: googleAccessToken, expoPushToken } = req.body;

      if (!idToken && !googleAccessToken) {
        res.status(400).json({
          error: "Token do Google é obrigatório",
          message: "Forneça o idToken ou accessToken do Google",
        });
        return;
      }

      let email: string | undefined;
      let name: string | undefined;
      let picture: string | undefined;

      if (idToken) {
        // Verificar o idToken com o Google (mais seguro)
        const ticket = await googleClient.verifyIdToken({
          idToken,
          audience: config.google.clientId,
        });

        const payload = ticket.getPayload();
        if (!payload || !payload.email) {
          res.status(400).json({
            error: "Token inválido",
            message: "Não foi possível obter informações do Google",
          });
          return;
        }

        if (!payload.email_verified) {
          res.status(401).json({
            error: "Email não verificado",
            message: "O email da conta Google precisa estar verificado para fazer login",
          });
          return;
        }

        email = payload.email;
        name = payload.name;
        picture = payload.picture;
      } else if (googleAccessToken) {
        // Verificar accessToken chamando a API do Google
        const googleRes = await fetch(
          `https://www.googleapis.com/oauth2/v3/userinfo`,
          {
            headers: { Authorization: `Bearer ${googleAccessToken}` },
          }
        );

        if (!googleRes.ok) {
          res.status(401).json({
            error: "Token do Google inválido",
            message: "O access token do Google é inválido ou expirou",
          });
          return;
        }

        const userInfo = (await googleRes.json()) as {
          email?: string;
          name?: string;
          picture?: string;
          email_verified?: boolean | string;
        };
        if (!userInfo.email) {
          res.status(400).json({
            error: "Token inválido",
            message: "Não foi possível obter informações do Google",
          });
          return;
        }

        if (userInfo.email_verified === false || userInfo.email_verified === "false") {
          res.status(401).json({
            error: "Email não verificado",
            message: "O email da conta Google precisa estar verificado para fazer login",
          });
          return;
        }

        email = userInfo.email;
        name = userInfo.name;
        picture = userInfo.picture;
      }

      if (!email) {
        res.status(400).json({
          error: "Email não encontrado",
          message: "Não foi possível obter o email da conta Google",
        });
        return;
      }

      // Verificar se o usuário já existe
      let user = await db<User>("users").where({ email }).first();

      if (user) {
        // Usuário existe — fazer login
        console.log("✅ Google Login: Usuário existente, id:", user.id);
      } else {
        // Usuário novo — criar conta
        console.log("✅ Google Register: Criando nova conta");

        // Gerar senha aleatória (o usuário nunca vai usá-la, pois usa Google)
        const randomPassword = crypto.randomBytes(32).toString("hex");
        const passwordHash = await PasswordService.hash(randomPassword);

        const [userId] = await db("users").insert({
          email: email.toLowerCase().trim(),
          password_hash: passwordHash,
          name: name || email.split("@")[0],
          avatar_url: picture || null,
          email_verified_at: new Date(), // Google já verifica o email
        });

        console.log("✅ Google Register: conta criada, id:", userId);

        // Criar perfil
        await db("user_profiles").insert({
          user_id: userId,
          member_since: new Date().toLocaleDateString("pt-BR", {
            month: "long",
            year: "numeric",
          }),
        });

        // Criar preferências padrão
        await db("user_preferences").insert({
          user_id: userId,
          push_notifications: true,
          location_services: true,
          app_language: "pt-BR",
        });

        // Criar assinatura free
        await db("subscriptions").insert({
          user_id: userId,
          plan: "free",
          status: "active",
          starts_at: new Date(),
          expires_at: null,
          price_cve: 0,
        });

        user = await db<User>("users").where({ id: userId }).first();
      }

      if (!user) {
        res.status(500).json({
          error: "Erro no servidor",
          message: "Falha ao criar ou buscar usuário",
        });
        return;
      }

      // Contas bloqueadas não podem logar nem por Google
      if (user.blocked_at) {
        res.status(403).json({
          error: "Conta bloqueada",
          message: "Esta conta está bloqueada. Entre em contato com o suporte.",
        });
        return;
      }

      // Registrar/atualizar o push token antes do 2FA
      await AuthController.updatePushTokenIfChanged(user, expoPushToken);

      // 2FA obrigatório: o Google valida a identidade, mas os tokens JWT da
      // aplicação só saem depois do código OTP ser confirmado.
      await AuthController.start2FA(user, res);
    } catch (error: any) {
      console.error("Erro no Google Login:", error);

      // Token inválido ou expirado
      if (error.message?.includes("Token used too late") ||
          error.message?.includes("Invalid token") ||
          error.message?.includes("Wrong number of segments")) {
        res.status(401).json({
          error: "Token do Google inválido",
          message: "O token de autenticação do Google é inválido ou expirou. Tente novamente.",
        });
        return;
      }

      res.status(500).json({
        error: "Erro no servidor",
        message: "Falha no login com Google",
      });
    }
  }
}
