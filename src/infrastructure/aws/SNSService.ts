// src/infrastructure/aws/SNSService.ts

import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { AppointmentPayload } from '../../domain/models/Appointment';
import { ISnsService } from './ISnsService';



export class SNSService implements ISnsService {
    private client: SNSClient;
    private topicArn: string;

    constructor() {
        this.client = new SNSClient({ region: 'us-east-1' });
        this.topicArn = process.env.SNS_TOPIC_ARN || '';
    }


    async publishMessage(payload: AppointmentPayload, countryISO: string): Promise<void> {
        const command = {
            TopicArn: this.topicArn,
            Message: JSON.stringify(payload),
            MessageAttributes: {
           
                countryISO: {
                    DataType: "String",
                    StringValue: countryISO,
                },
            },
        };

        try {
            await this.client.send(new PublishCommand(command));
            console.log(`Mensaje publicado en SNS para ${countryISO}. data: ${JSON.stringify(command)}`);
            
        } catch (error) {
            console.error(`Error al publicar en SNS, error: ${error}. data : ${JSON.stringify(command)}`);
            throw error;
        }
    }
}