// src/infrastructure/aws/DynamoDBRepository.ts

import { DynamoDBClient, PutItemCommand, QueryCommand, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import { marshall, unmarshall } from "@aws-sdk/util-dynamodb";
import { AppointmentRecord } from '../../domain/models/Appointment';
import { IAppointmentRepository } from "../../domain/repositories/IAppointmentRepository";


// Asumimos que la variable de entorno APPOINTMENT_TABLE está definida en serverless.yml
const TABLE_NAME = process.env.APPOINTMENT_TABLE!;

export class DynamoDBRepository implements IAppointmentRepository {
    private client: DynamoDBClient;

    constructor() {
        this.client = new DynamoDBClient({});
    }

    async save(record: AppointmentRecord): Promise<void> {
        const command = new PutItemCommand({
            TableName: TABLE_NAME,
            Item: marshall(record),
        });
        await this.client.send(command);
    }

    async findByInsuredId(insuredId: string): Promise<AppointmentRecord[]> {
        // [cite_start]// Listado de peticiones por código de asegurado [cite: 30]
        const command = new QueryCommand({
            TableName: TABLE_NAME,
            KeyConditionExpression: "insuredId = :id",
            ExpressionAttributeValues: {
                ":id": { S: insuredId }
            }
        });

        const result = await this.client.send(command);
        if (!result.Items) return [];

        return result.Items.map(item => unmarshall(item) as AppointmentRecord);
    }

    async updateStatus(insuredId: string, scheduleId: number, status: string): Promise<void> {
        // [cite_start]// Actualizar el estado del agendamiento a "completed" en la tabla de DynamoDB [cite: 27]
        console.log(`Actualizando estado para insuredId: ${insuredId}, scheduleId: ${scheduleId} a status: ${status}`);
        const command = new UpdateItemCommand({
            TableName: TABLE_NAME,
            Key: marshall({ insuredId: insuredId, scheduleId: scheduleId }),
            UpdateExpression: "SET #st = :s, updatedAt = :u",
            ExpressionAttributeNames: { "#st": "status" },
            ExpressionAttributeValues: marshall({
                ":s": status,
                ":u": new Date().toISOString()
            }),
            ReturnValues: "NONE",
        });
        await this.client.send(command);
    }
}