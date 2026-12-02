import { Response } from "express";
import { AuthRequest } from "../../middleware/authenticate";
import {
  DayNotFoundError,
  DuplicateStopError,
  InvalidInputError,
  LimitReachedError,
  PlaceNotFoundError,
  StopNotFoundError,
  TripNotFoundError,
  TripsService,
} from "./TripsService";
import { KnexTripsRepository } from "./TripsRepository";

// Manual DI, same as the other modules.
const service = new TripsService(new KnexTripsRepository());

const id = (value: string | undefined) => Number(value);

/** Maps domain errors to HTTP. Unknown errors are logged and become a 500. */
function handleError(error: unknown, res: Response, action: string): void {
  if (error instanceof TripNotFoundError) {
    res.status(404).json({ error: "Roteiro não encontrado" });
  } else if (error instanceof DayNotFoundError) {
    res.status(404).json({ error: "Dia não encontrado" });
  } else if (error instanceof StopNotFoundError) {
    res.status(404).json({ error: "Lugar do roteiro não encontrado" });
  } else if (error instanceof PlaceNotFoundError) {
    res.status(404).json({ error: "Lugar não encontrado" });
  } else if (error instanceof DuplicateStopError) {
    res.status(409).json({ error: "Duplicado", message: "Este lugar já está neste dia" });
  } else if (error instanceof LimitReachedError) {
    res.status(409).json({ error: "Limite atingido", limit: error.limit, message: error.message });
  } else if (error instanceof InvalidInputError) {
    res.status(400).json({ error: "Dados inválidos", message: error.message });
  } else {
    console.error(`Erro ao ${action}:`, error);
    res.status(500).json({ error: "Erro no servidor", message: `Falha ao ${action}` });
  }
}

/** Interface-adapter layer: parses the request, calls the service, maps the result. */
export class TripsController {
  static async list(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(200).json({ trips: await service.list(req.user!.userId) });
    } catch (error) {
      handleError(error, res, "listar roteiros");
    }
  }

  static async create(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(201).json(await service.create(req.user!.userId, req.body ?? {}));
    } catch (error) {
      handleError(error, res, "criar roteiro");
    }
  }

  static async get(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(200).json(await service.detail(req.user!.userId, id(req.params.id)));
    } catch (error) {
      handleError(error, res, "buscar roteiro");
    }
  }

  static async update(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(200).json(await service.update(req.user!.userId, id(req.params.id), req.body ?? {}));
    } catch (error) {
      handleError(error, res, "atualizar roteiro");
    }
  }

  static async remove(req: AuthRequest, res: Response): Promise<void> {
    try {
      await service.remove(req.user!.userId, id(req.params.id));
      res.status(204).send();
    } catch (error) {
      handleError(error, res, "apagar roteiro");
    }
  }

  static async addDay(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(201).json(await service.addDay(req.user!.userId, id(req.params.id)));
    } catch (error) {
      handleError(error, res, "adicionar dia");
    }
  }

  static async removeDay(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(200).json(await service.removeDay(req.user!.userId, id(req.params.id), id(req.params.dayId)));
    } catch (error) {
      handleError(error, res, "remover dia");
    }
  }

  static async addStop(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(201).json(await service.addStop(req.user!.userId, id(req.params.id), id(req.params.dayId), req.body ?? {}));
    } catch (error) {
      handleError(error, res, "adicionar lugar");
    }
  }

  static async reorderStops(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(200).json(await service.reorderStops(req.user!.userId, id(req.params.id), id(req.params.dayId), req.body?.stopIds));
    } catch (error) {
      handleError(error, res, "reordenar lugares");
    }
  }

  static async updateStop(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(200).json(await service.updateStop(req.user!.userId, id(req.params.id), id(req.params.stopId), req.body ?? {}));
    } catch (error) {
      handleError(error, res, "atualizar lugar");
    }
  }

  static async removeStop(req: AuthRequest, res: Response): Promise<void> {
    try {
      res.status(200).json(await service.removeStop(req.user!.userId, id(req.params.id), id(req.params.stopId)));
    } catch (error) {
      handleError(error, res, "remover lugar");
    }
  }
}
