// src/api/appointment-handler-cl.ts

import { SQSHandler } from 'aws-lambda';
import { AppointmentPayload } from '../domain/models/Appointment';
import { RDSMySQLRepository } from '../infrastructure/aws/RDSMySQLRepository';

import { IEventBridgeService } from '../infrastructure/aws/IEventBridgeService';
import { EventBridgeService } from '../infrastructure/aws/EventBridgeService';

// Inicialización de servicios (se asume que CL ya existe)
const rdsRepo = new RDSMySQLRepository('CL'); 
const eventBridgeService: IEventBridgeService = new EventBridgeService();

export const handler: SQSHandler = async (event) => {
    try {
        for (const record of event.Records) {
            // El mensaje de SQS viene de SNS. El cuerpo del mensaje de SNS está en el campo 'Message'
            const snsMessageBody = JSON.parse(record.body).Message;
            const appointmentData: AppointmentPayload = JSON.parse(snsMessageBody); 

            // 1. Almacenar en MySQL para CL (Paso 4)
            await rdsRepo.saveAppointment(appointmentData); 

            // 2. Enviar Conformidad a EventBridge (Paso 5)
            const eventDetail = {
                scheduleId: appointmentData.scheduleId,
                status: 'completed'
            };

            await eventBridgeService.putEvent(
                'appointment.service', // Fuente
                'APPOINTMENT_COMPLETED', // Tipo de Evento
                eventDetail
            );
        }
    } catch (error) {
        console.error("Error en appointment_cl handler:", error);
        throw error;
    }
};