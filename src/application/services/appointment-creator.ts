// src/application/services/AppointmentCreator.ts

import { AppointmentPayload, AppointmentRecord, AppointmentStatus } from '../../domain/models/Appointment';
import { IAppointmentRepository } from '../../domain/repositories/IAppointmentRepository';
import { ISnsService } from '../../infrastructure/aws/ISnsService';

export class AppointmentCreator {
    private dynamoRepo: IAppointmentRepository;
    private snsService: ISnsService;


    constructor(dynamoRepo: IAppointmentRepository, snsService: ISnsService) {
        this.dynamoRepo = dynamoRepo;
        this.snsService = snsService;
    } 

    public async create(payload: AppointmentPayload): Promise<{ message: string }> {
      
        const appointmentRecord: AppointmentRecord = {
            ...payload,
            status: 'pending' as AppointmentStatus,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
    
        };

        await this.dynamoRepo.save(appointmentRecord);

        await this.snsService.publishMessage(
            payload,
            payload.countryISO 
        );

 
        return { message: 'El agendamiento está en proceso.' };
    }
}