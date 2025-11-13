// src/domain/models/Appointment.ts

export type CountryISO = 'PE' | 'CL'; 
export type AppointmentStatus = 'pending' | 'completed';

export interface AppointmentPayload {
    insuredId: string;   
    scheduleId: number;   
    countryISO: CountryISO; 
}

export interface AppointmentRecord extends AppointmentPayload {
    status: AppointmentStatus;
    createdAt: string;
    updatedAt: string;
   
}