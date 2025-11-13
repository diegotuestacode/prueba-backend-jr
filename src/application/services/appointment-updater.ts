// src/application/services/AppointmentUpdater.ts

import { IAppointmentRepository } from '../../domain/repositories/IAppointmentRepository';


export class AppointmentUpdater {
    private dynamoRepo: IAppointmentRepository;

   
    constructor(dynamoRepo: IAppointmentRepository) {
        this.dynamoRepo = dynamoRepo;
    }

    
    public async updateStatus(insuredId: string, scheduleId: number, status: string): Promise<void> {
        if (status !== 'completed') {
         
            console.warn(`Intento de actualizar a estado no permitido: ${status}`);
        }

        
        await this.dynamoRepo.updateStatus(insuredId, scheduleId, status);
        
        console.log(`Estado de Schedule ID ${scheduleId} actualizado a 'completed' en DynamoDB.`);
    }
}