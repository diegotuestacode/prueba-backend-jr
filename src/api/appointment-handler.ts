
import { Handler, APIGatewayProxyEvent, SQSHandler, SQSBatchResponse, SQSEvent } from 'aws-lambda';
import { DynamoDBRepository } from '../infrastructure/aws/DynamoDBRepository';
import { SNSService } from '../infrastructure/aws/SNSService';


import { AppointmentPayload } from '../domain/models/Appointment'; 
import { AppointmentCreator } from '../application/services/appointment-creator';
import { AppointmentUpdater } from '../application/services/appointment-updater';


const dynamoRepo = new DynamoDBRepository(); 
const snsService = new SNSService();


const appointmentCreator = new AppointmentCreator(dynamoRepo, snsService);
const appointmentUpdater = new AppointmentUpdater(dynamoRepo);


const sqsConfirmationHandler = async (event: SQSEvent): Promise<SQSBatchResponse | void> => {
 
    console.log("Evento SQS de confirmación de agendamiento recibido.", JSON.stringify(event));
    
    for (const record of event.Records) {
    try {

        const rawBody = record.body;
        let parsedBody: any;
        try {
        parsedBody = JSON.parse(rawBody);
        } catch (err) {
        console.warn('Record.body no es JSON válido:', rawBody);
        throw err;
        }

       
        const eventObj = parsedBody?.Message ? JSON.parse(parsedBody.Message) : parsedBody;
      
        const confirmationDetail = eventObj.detail || eventObj;

        const { insuredId, scheduleId, status } = confirmationDetail;
        if (!insuredId || typeof scheduleId === 'undefined') {
        console.error('Faltan datos en confirmationDetail:', confirmationDetail);
       
        throw new Error('Invalid confirmation payload');
        }

        const parsedScheduleId = typeof scheduleId === 'string' ? parseInt(scheduleId, 10) : scheduleId;

      
        await appointmentUpdater.updateStatus(insuredId, parsedScheduleId, status || 'completed');

        console.log(`Update ok: insuredId=${insuredId} scheduleId=${parsedScheduleId} status=${status || 'completed'}`);

       
    } catch (error) {
        console.error(`Error procesando record SQS ${record.messageId}:`, error);
    
        throw error;
    }
    }

  
};



export const handler: Handler<any, any> = async (event) => {
    
  
     console.log(`handler: ${JSON.stringify(event)}`);
    if (event.Records && event.Records[0]?.eventSource === 'aws:sqs') {
    
        return await sqsConfirmationHandler(event as SQSEvent); 
    }

   
    const httpEvent = event as APIGatewayProxyEvent;

    try {
        
      
        if (httpEvent.httpMethod === 'POST' && httpEvent.body) {
            const payload: AppointmentPayload = JSON.parse(httpEvent.body);
            
            const result = await appointmentCreator.create(payload);

            return {
                statusCode: 201, 
                body: JSON.stringify(result),
            };
        }

      
        if (httpEvent.httpMethod === 'GET' && httpEvent.pathParameters?.insuredId) {
            const insuredId = httpEvent.pathParameters.insuredId;

            const appointments = await dynamoRepo.findByInsuredId(insuredId);

            return {
                statusCode: 200,
                body: JSON.stringify(appointments),
            };
        }
        
        return { statusCode: 400, body: JSON.stringify({ message: "Método o ruta HTTP no soportada" }) };

    } catch (error) {
        console.error("Error en handler de API Gateway:", error);
        return { statusCode: 500, body: JSON.stringify({ message: "Error interno del servidor" }) };
    }
};