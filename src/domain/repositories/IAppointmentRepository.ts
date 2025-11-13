// src/domain/repositories/IAppointmentRepository.ts

import { AppointmentRecord } from '../models/Appointment';


export interface IAppointmentRepository {
  
    save(record: AppointmentRecord): Promise<void>;

   
    findByInsuredId(insuredId: string): Promise<AppointmentRecord[]>;
    
   
    updateStatus(insuredId: string, scheduleId: number, status: string): Promise<void>;

  
}