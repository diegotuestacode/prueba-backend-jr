// src/domain/repositories/IAppointmentRepository.ts

import { AppointmentRecord } from '../models/Appointment';

/**
 * Interfaz para el Repositorio de Agendamientos.
 * Define las operaciones necesarias para la capa de aplicación.
 */
export interface IAppointmentRepository {
    /**
     * Guarda un nuevo registro de agendamiento. Usado inicialmente para estado 'pending'.
     */
    save(record: AppointmentRecord): Promise<void>;

    /**
     * Busca todos los agendamientos para un asegurado específico. Usado para el endpoint GET.
     */
    findByInsuredId(insuredId: string): Promise<AppointmentRecord[]>;
    
    /**
     * Actualiza el estado de un agendamiento.
     * @param insuredId - Clave HASH de DynamoDB
     * @param scheduleId - Clave RANGE de DynamoDB
     * @param status - El nuevo estado ('completed')
     */
    updateStatus(insuredId: string, scheduleId: number, status: string): Promise<void>;

    // NOTA: Los repositorios específicos de infraestructura (DynamoDBRepository y 
    // RDSMySQLRepository) deben implementar esta interfaz, aunque RDS pueda requerir 
    // métodos adicionales específicos para su flujo de negocio (como el registro final).
}