// src/infrastructure/aws/IEventBridgeService.ts

// Interfaz para el servicio de EventBridge (para enviar la conformidad del agendamiento)
export interface IEventBridgeService {
    putEvent(source: string, detailType: string, detail: any): Promise<void>;
}