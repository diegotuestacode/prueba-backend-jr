
import { AppointmentPayload } from '../../domain/models/Appointment';


export class RDSMySQLRepository {
    private country: string;
    

    constructor(country: string) {
        this.country = country;
 
    }


    public async saveAppointment(data: AppointmentPayload): Promise<void> {
     
    await new Promise(resolve => setTimeout(resolve, 50)); 
    
    console.log(`[RDS - ${this.country}] Agendamiento registrado exitosamente en MySQL. Schedule ID: ${data.scheduleId}`);
    }
}