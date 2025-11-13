// src/application/services/AppointmentUpdater.ts

import { IAppointmentRepository } from '../../domain/repositories/IAppointmentRepository';

/**
 * Servicio de la Capa de Aplicación.
 * Contiene la lógica para actualizar el estado del agendamiento en DynamoDB (Paso 6).
 */
export class AppointmentUpdater {
    private dynamoRepo: IAppointmentRepository;

    // Depende de la interfaz de repositorio (implementada por DynamoDBRepository)
    constructor(dynamoRepo: IAppointmentRepository) {
        this.dynamoRepo = dynamoRepo;
    }

    /**
     * Actualiza el estado del agendamiento en DynamoDB a 'completed'.
     */
    public async updateStatus(insuredId: string, scheduleId: number, status: string): Promise<void> {
        if (status !== 'completed') {
            // Se puede agregar lógica de manejo de errores si el estado no es el esperado
            console.warn(`Intento de actualizar a estado no permitido: ${status}`);
        }

        // Llamada al repositorio para actualizar el estado
        await this.dynamoRepo.updateStatus(insuredId, scheduleId, status);
        
        console.log(`Estado de Schedule ID ${scheduleId} actualizado a 'completed' en DynamoDB.`);
    }
}