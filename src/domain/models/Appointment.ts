// src/domain/models/Appointment.ts

export type CountryISO = 'PE' | 'CL'; // Solo puede ser PE o CL [cite: 19]
export type AppointmentStatus = 'pending' | 'completed';

export interface AppointmentPayload {
    insuredId: string;   // Código del asegurado de 5 dígitos [cite: 16]
    scheduleId: number;  // Identificador del espacio a agendar [cite: 16]
    countryISO: CountryISO; // Identificador de país [cite: 19]
}

export interface AppointmentRecord extends AppointmentPayload {
    status: AppointmentStatus; // Estado: pending o completed [cite: 21, 27]
    createdAt: string;
    updatedAt: string;
    // Asumir campos extra [cite: 59]
}