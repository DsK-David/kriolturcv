import { db } from "../database/connection";
import { AuthRequest } from "../middleware/authenticate";

export class AdminAuditService {
  static async log(
    req: AuthRequest,
    action: string,
    entityType: string,
    entityId: number | null,
    details?: Record<string, unknown>
  ): Promise<void> {
    try {
      await db("admin_audit_logs").insert({
        admin_user_id: req.user?.userId ?? null,
        action,
        entity_type: entityType,
        entity_id: entityId,
        details: details ? JSON.stringify(details) : null,
        ip_address: req.ip ?? null,
        created_at: new Date(),
      });
    } catch (error) {
      // Auditoria não pode derrubar a ação principal — só registra o erro.
      console.error("Erro ao gravar log de auditoria:", error);
    }
  }
}
