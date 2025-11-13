// src/api/appointment-handler-cl.ts

import { SQSHandler } from 'aws-lambda';
import { AppointmentPayload } from '../domain/models/Appointment';
import { RDSMySQLRepository } from '../infrastructure/aws/RDSMySQLRepository';

import { IEventBridgeService } from '../infrastructure/aws/IEventBridgeService';
import { EventBridgeService } from '../infrastructure/aws/EventBridgeService';

// Inicialización de servicios
const rdsRepo = new RDSMySQLRepository('CL'); 
const eventBridgeService: IEventBridgeService = new EventBridgeService();

export const handler: SQSHandler = async (event) => {
    try {
        for (const record of event.Records) {
          
            const snsMessageBody = JSON.parse(record.body).Message;
            const appointmentData: AppointmentPayload = JSON.parse(snsMessageBody); 

            await rdsRepo.saveAppointment(appointmentData); 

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