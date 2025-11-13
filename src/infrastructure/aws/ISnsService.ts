// src/infrastructure/aws/ISnsService.ts

import { AppointmentPayload } from '../../domain/models/Appointment';

// Interfaz para la publicación de mensajes a SNS.
// La lógica de negocio la usa sin saber cómo funciona internamente.
export interface ISnsService {
    publishMessage(payload: AppointmentPayload, countryISO: string): Promise<void>;
}