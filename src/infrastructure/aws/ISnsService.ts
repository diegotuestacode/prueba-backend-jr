

import { AppointmentPayload } from '../../domain/models/Appointment';


export interface ISnsService {
    publishMessage(payload: AppointmentPayload, countryISO: string): Promise<void>;
}