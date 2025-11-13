// src/application/services/AppointmentCreator.ts

import { AppointmentPayload, AppointmentRecord, AppointmentStatus } from '../../domain/models/Appointment';
import { IAppointmentRepository } from '../../domain/repositories/IAppointmentRepository';
import { ISnsService } from '../../infrastructure/aws/ISnsService';

export class AppointmentCreator {
    private dynamoRepo: IAppointmentRepository;
    private snsService: ISnsService;

    // Inyección de dependencias para cumplir con SOLID (Inversion de Control)
    constructor(dynamoRepo: IAppointmentRepository, snsService: ISnsService) {
        this.dynamoRepo = dynamoRepo;
        this.snsService = snsService;
    } 

    public async create(payload: AppointmentPayload): Promise<{ message: string }> {
        // 1. Crear el registro inicial con estado "pending"
        const appointmentRecord: AppointmentRecord = {
            ...payload,
            status: 'pending' as AppointmentStatus,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            // [cite_start]// Asumir campos extras según el criterio [cite: 59, 47]
        };

        // [cite_start]// Guardar la información en la tabla de DynamoDB indicando que el estado es "pending" [cite: 21]
        await this.dynamoRepo.save(appointmentRecord);

        // [cite_start]// 2. Enviar la información a un SNS [cite: 22]
        // Se envía todo el payload para que los lambdas de país lo procesen
        await this.snsService.publishMessage(
            payload,
            payload.countryISO // Usar countryISO como atributo del mensaje para el filtro de SNS [cite: 23]
        );

        // [cite_start]// Devolver el mensaje de que el agendamiento está en proceso [cite: 5]
        return { message: 'El agendamiento está en proceso.' };
    }
}