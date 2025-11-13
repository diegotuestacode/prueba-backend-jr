// src/api/appointment-handler-pe.ts

import { SQSHandler } from 'aws-lambda';
import { AppointmentPayload } from '../domain/models/Appointment';
import { RDSMySQLRepository } from '../infrastructure/aws/RDSMySQLRepository';
import { EventBridgeService } from '../infrastructure/aws/EventBridgeService';
import { IEventBridgeService } from '../infrastructure/aws/IEventBridgeService';

// Inicialización de servicios (se asume que PE ya existe)
const rdsRepo = new RDSMySQLRepository("PE"); 
const eventBridgeService: IEventBridgeService = new EventBridgeService();

export const handler: SQSHandler = async (event) => {
     console.log(`event: ${JSON.stringify(event)}, length: ${event.Records?.length}`);
    try {
        for (const record of event.Records) {
              console.log(`record: ${(record?.body)}, typeof: ${typeof record?.body}`);
           // 1. Parsear el BODY del Record SQS: Esto es el JSON de la Notificación de SNS
           if (!record.body) {
            console.error(`record: ${JSON.stringify(record)}`);
            continue;
           }
            const rawBody = record.body ?? '{}';
            const appointmentData: AppointmentPayload = JSON.parse(rawBody);

            console.log("Payload de Perú recibido y parseado:", appointmentData);

            // --- Lógica de Negocio ---
            
            // 3. Almacenar en MySQL para PE (Paso 4)
            // Se asume que saveAppointment maneja la conexión a RDS.
            await rdsRepo.saveAppointment(appointmentData); 

            // 4. Enviar Conformidad a EventBridge (Paso 5)
            const eventDetail = {
                insuredId: appointmentData.insuredId, // Incluir el ID para que el Lambda principal sepa qué actualizar
                scheduleId: appointmentData.scheduleId,
                status: 'completed'
            };
               console.log(`Payload de Perú recibido y parseado, eventDetail: ${JSON.stringify(eventDetail)}`);

            await eventBridgeService.putEvent(
                'appointment.service', // Fuente del evento
                'APPOINTMENT_COMPLETED', // Tipo de Evento
                eventDetail
            );
        }
    } catch (error) {
        console.error("Error en appointment_pe handler:", error);
        // En un caso real, podrías lanzar el error para que SQS lo reintente (retry)
        throw error; 
    }
};