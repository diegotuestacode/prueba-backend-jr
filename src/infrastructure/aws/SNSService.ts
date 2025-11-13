// src/infrastructure/aws/SNSService.ts

import { SNSClient, PublishCommand } from "@aws-sdk/client-sns";
import { AppointmentPayload } from '../../domain/models/Appointment';
import { ISnsService } from './ISnsService';

// Asumimos que el ARN del tópico está definido en serverless.yml

export class SNSService implements ISnsService {
    private client: SNSClient;
    private topicArn: string;

    constructor() {
        this.client = new SNSClient({ region: 'us-east-1' });
        this.topicArn = process.env.SNS_TOPIC_ARN || '';
    }

    /**
     * Publica el payload del agendamiento en el tópico SNS.
     * El countryISO se envía como atributo para el filtrado en SQS.
     */
    async publishMessage(payload: AppointmentPayload, countryISO: string): Promise<void> {
        const command = {
            TopicArn: this.topicArn,
            Message: JSON.stringify(payload),
            MessageAttributes: {
                // Atributo crucial para el filtro de SQS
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