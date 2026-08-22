import { Router } from "express";
import { body } from "express-validator";
import { authenticate } from "../middleware/authenticate";
import { requireAdmin } from "../middleware/requireAdmin";
import { validate } from "../middleware/validator";
import { AdminGuidesController } from "../controllers/AdminGuidesController";
import { AdminPlacesController } from "../controllers/AdminPlacesController";
import { AdminUsersController } from "../controllers/AdminUsersController";
import { AdminReportsController } from "../controllers/AdminReportsController";
import { AdminLogsController } from "../controllers/AdminLogsController";
import { AdminTeamsController } from "../controllers/AdminTeamsController";
import { AdminRolesController } from "../controllers/AdminRolesController";
import { AdminInventoryController } from "../controllers/AdminInventoryController";
import { AdminFinanceController } from "../controllers/AdminFinanceController";
import { AdminPaymentsController } from "../controllers/AdminPaymentsController";
import { AdminSubscriptionsController } from "../controllers/AdminSubscriptionsController";
import { AdminInvoicesController } from "../controllers/AdminInvoicesController";
import { AdminNotificationsController } from "../controllers/AdminNotificationsController";
import { AdminSettingsController } from "../controllers/AdminSettingsController";
import { AdminSupportController } from "../controllers/AdminSupportController";
import { AdminIntegrationsController } from "../controllers/AdminIntegrationsController";
import { AdminSecurityController } from "../controllers/AdminSecurityController";

const router = Router();

router.use(authenticate, requireAdmin);

// Guias
router.post("/guides", validate([
  body("name").notEmpty().trim().withMessage("Nome é obrigatório"),
  body("avatar").notEmpty().withMessage("Avatar é obrigatório"),
  body("phone").notEmpty().withMessage("Telefone é obrigatório"),
  body("specialties").isArray({ min: 1 }).withMessage("Especialidades são obrigatórias"),
  body("languages").isArray({ min: 1 }).withMessage("Idiomas são obrigatórios"),
  body("island").notEmpty().withMessage("Ilha é obrigatória"),
  body("hourly_rate").notEmpty().withMessage("Valor por hora é obrigatório"),
]), AdminGuidesController.create);
router.put("/guides/:id", AdminGuidesController.update);
router.delete("/guides/:id", AdminGuidesController.remove);

// Lugares
router.post("/places", validate([
  body("name").notEmpty().trim().withMessage("Nome é obrigatório"),
  body("island").notEmpty().withMessage("Ilha é obrigatória"),
  body("category").notEmpty().withMessage("Categoria é obrigatória"),
  body("latitude").isFloat().withMessage("Latitude inválida"),
  body("longitude").isFloat().withMessage("Longitude inválida"),
  body("description").notEmpty().withMessage("Descrição é obrigatória"),
  body("image_url").notEmpty().withMessage("Imagem é obrigatória"),
]), AdminPlacesController.create);
router.put("/places/:id", AdminPlacesController.update);
router.delete("/places/:id", AdminPlacesController.remove);

// Usuários
router.get("/users", AdminUsersController.list);
router.get("/users/:id", AdminUsersController.getById);
router.patch("/users/:id/role", validate([
  body("role").isIn(["user", "admin"]).withMessage("Papel inválido"),
]), AdminUsersController.updateRole);
router.patch("/users/:id/block", validate([
  body("blocked").isBoolean().withMessage("Valor de bloqueio inválido"),
]), AdminUsersController.setBlocked);
router.patch("/users/:id/email", validate([
  body("email").isEmail().normalizeEmail().withMessage("Email inválido"),
]), AdminUsersController.updateEmail);

// Relatórios e logs
router.get("/reports/dashboard", AdminReportsController.getDashboard);
router.get("/reports/revenue", AdminReportsController.getRevenue);
router.get("/reports/engagement", AdminReportsController.getEngagement);
router.get("/reports/content", AdminReportsController.getContent);
router.get("/reports/trends", AdminReportsController.getTrends);
router.get("/reports/user-segments", AdminReportsController.getUserSegments);
router.get("/reports/activity", AdminReportsController.getActivity);
router.get("/logs", AdminLogsController.list);

// Equipas
router.get("/teams", AdminTeamsController.list);
router.get("/teams/:id", AdminTeamsController.getById);
router.post("/teams", validate([
  body("name").notEmpty().trim().withMessage("Nome é obrigatório"),
]), AdminTeamsController.create);
router.put("/teams/:id", AdminTeamsController.update);
router.delete("/teams/:id", AdminTeamsController.remove);
router.post("/teams/:id/members", validate([
  body("user_id").isInt().withMessage("Utilizador inválido"),
]), AdminTeamsController.addMember);
router.delete("/teams/:id/members/:userId", AdminTeamsController.removeMember);

// Funções e permissões
router.get("/roles", AdminRolesController.list);
router.get("/roles/:id", AdminRolesController.getById);
router.post("/roles", validate([
  body("name").notEmpty().trim().withMessage("Nome é obrigatório"),
  body("slug").notEmpty().trim().withMessage("Slug é obrigatório"),
]), AdminRolesController.create);
router.put("/roles/:id", AdminRolesController.update);
router.delete("/roles/:id", AdminRolesController.remove);
router.post("/roles/:id/assignments", validate([
  body("user_id").isInt().withMessage("Utilizador inválido"),
]), AdminRolesController.assignRole);
router.delete("/roles/:id/assignments/:assignmentId", AdminRolesController.removeAssignment);

// Inventário
router.get("/inventory", AdminInventoryController.list);
router.get("/inventory/:id", AdminInventoryController.getById);
router.post("/inventory", validate([
  body("name").notEmpty().trim().withMessage("Nome é obrigatório"),
]), AdminInventoryController.create);
router.put("/inventory/:id", AdminInventoryController.update);
router.delete("/inventory/:id", AdminInventoryController.remove);

// Finanças
router.get("/finance/overview", AdminFinanceController.overview);
router.get("/finance/revenue-chart", AdminFinanceController.revenueChart);

// Pagamentos
router.get("/payments", AdminPaymentsController.list);
router.get("/payments/:id", AdminPaymentsController.getById);
router.post("/payments/:id/refund", AdminPaymentsController.refund);

// Subscrições
router.get("/subscriptions", AdminSubscriptionsController.list);
router.get("/subscriptions/:id", AdminSubscriptionsController.getById);
router.post("/subscriptions/:id/cancel", AdminSubscriptionsController.cancel);

// Faturas
router.get("/invoices", AdminInvoicesController.list);
router.get("/invoices/:id", AdminInvoicesController.getById);
router.post("/invoices/:id/mark-paid", AdminInvoicesController.markAsPaid);

// Notificações
router.get("/notifications", AdminNotificationsController.list);
router.patch("/notifications/:id/read", AdminNotificationsController.markAsRead);
router.post("/notifications/mark-all-read", AdminNotificationsController.markAllAsRead);
router.post("/notifications", validate([
  body("title").notEmpty().trim().withMessage("Título é obrigatório"),
]), AdminNotificationsController.create);
router.delete("/notifications/:id", AdminNotificationsController.remove);

// Definições
router.get("/settings", AdminSettingsController.list);
router.get("/settings/:key", AdminSettingsController.getByKey);
router.put("/settings/:key", AdminSettingsController.update);

// Suporte
router.get("/support", AdminSupportController.list);
router.get("/support/:id", AdminSupportController.getById);
router.patch("/support/:id/status", validate([
  body("status").isIn(["open", "in_progress", "resolved", "closed"]).withMessage("Status inválido"),
]), AdminSupportController.updateStatus);
router.post("/support/:id/assign", validate([
  body("assigned_to").isInt().withMessage("Administrador inválido"),
]), AdminSupportController.assignTicket);

// Integrações
router.get("/integrations", AdminIntegrationsController.list);
router.get("/integrations/:id", AdminIntegrationsController.getById);
router.post("/integrations", validate([
  body("name").notEmpty().trim().withMessage("Nome é obrigatório"),
  body("provider").notEmpty().trim().withMessage("Provider é obrigatório"),
]), AdminIntegrationsController.create);
router.put("/integrations/:id", AdminIntegrationsController.update);
router.delete("/integrations/:id", AdminIntegrationsController.remove);
router.post("/integrations/:id/toggle", AdminIntegrationsController.toggle);

// Segurança
router.get("/security/login-attempts", AdminSecurityController.loginAttempts);
router.get("/security/failed-attempts-chart", AdminSecurityController.failedAttemptsChart);
router.get("/security/active-sessions", AdminSecurityController.activeSessions);

export default router;
