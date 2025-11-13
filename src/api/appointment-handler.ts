// src/api/appointment-handler.ts

// Usamos el tipo genérico Handler para cubrir tanto API Gateway como SQS
import { Handler, APIGatewayProxyEvent, SQSHandler, SQSBatchResponse, SQSEvent } from 'aws-lambda';
import { DynamoDBRepository } from '../infrastructure/aws/DynamoDBRepository';
import { SNSService } from '../infrastructure/aws/SNSService';

// ¡IMPORTACIÓN CORREGIDA DE LA INTERFAZ!
import { AppointmentPayload } from '../domain/models/Appointment'; 
import { AppointmentCreator } from '../application/services/appointment-creator';
import { AppointmentUpdater } from '../application/services/appointment-updater';

// Inicializar Repositorios y Servicios (se instancian una sola vez por contenedor Lambda)
const dynamoRepo = new DynamoDBRepository(); 
const snsService = new SNSService();

// Casos de Uso (Lógica de Negocio)
const appointmentCreator = new AppointmentCreator(dynamoRepo, snsService);
const appointmentUpdater = new AppointmentUpdater(dynamoRepo);


// --- HANDLER DE SQS DE CONFIRMACIÓN (Paso 6) ---
// Debe tener el tipo SQSHandler para el correcto manejo de Records
const sqsConfirmationHandler = async (event: SQSEvent): Promise<SQSBatchResponse | void> => {
    // Es bueno dejar un log general aquí para confirmar que se invocó SQS
    console.log("Evento SQS de confirmación de agendamiento recibido.", JSON.stringify(event));
    
    // Iteramos sobre cada registro en el lote de SQS
 // dentro de appointment-handler.ts (sqsConfirmationHandler)
    for (const record of event.Records) {
    try {
        // record.body puede ser:
        // - un JSON que es directamente el evento de EventBridge (si EventBridge -> SQS)
        // - un JSON con campos SNS (si SNS -> SQS envuelve). Detectamos ambos casos.
        const rawBody = record.body;
        let parsedBody: any;
        try {
        parsedBody = JSON.parse(rawBody);
        } catch (err) {
        console.warn('Record.body no es JSON válido:', rawBody);
        throw err;
        }

        // Si proviene de SNS (envelope), el body tendrá Message o Type
        const eventObj = parsedBody?.Message ? JSON.parse(parsedBody.Message) : parsedBody;
        // Si es un evento EventBridge, la carga real está en eventObj.detail
        const confirmationDetail = eventObj.detail || eventObj;

        const { insuredId, scheduleId, status } = confirmationDetail;
        if (!insuredId || typeof scheduleId === 'undefined') {
        console.error('Faltan datos en confirmationDetail:', confirmationDetail);
        // lanzamos para que SQS reintente si es necesario
        throw new Error('Invalid confirmation payload');
        }

        const parsedScheduleId = typeof scheduleId === 'string' ? parseInt(scheduleId, 10) : scheduleId;

        // Llamada al servicio de aplicación (actualiza en DynamoDB)
        await appointmentUpdater.updateStatus(insuredId, parsedScheduleId, status || 'completed');

        console.log(`Update ok: insuredId=${insuredId} scheduleId=${parsedScheduleId} status=${status || 'completed'}`);

        // No re-lanzar: si todo ok, función continúa y Lambda/SQS marcará el mensaje como procesado.
    } catch (error) {
        console.error(`Error procesando record SQS ${record.messageId}:`, error);
        // re-lanzar para que SQS haga retry / dead-letter según configuración
        throw error;
    }
    }

    // Si el bucle termina sin errores, Lambda elimina el lote.
};


// --- HANDLER PRINCIPAL (Dispatcher) ---
// Usamos Handler<any, any> para permitir la versatilidad de entrada
export const handler: Handler<any, any> = async (event) => {
    
    // 1. **DISPATCHER**: Determinar el tipo de invocación
    // Verificamos si la estructura es de SQS (si tiene la propiedad 'Records' y eventSource: 'aws:sqs')
     console.log(`handler: ${JSON.stringify(event)}`);
    if (event.Records && event.Records[0]?.eventSource === 'aws:sqs') {
        // Ejecutar la lógica de confirmación SQS
        return await sqsConfirmationHandler(event as SQSEvent); 
    }

    // El Lambda fue invocado por API Gateway (HTTP)
    const httpEvent = event as APIGatewayProxyEvent;

    try {
        
        // 2. **LÓGICA HTTP POST**: Registro inicial (Paso 1 y 2)
        if (httpEvent.httpMethod === 'POST' && httpEvent.body) {
            const payload: AppointmentPayload = JSON.parse(httpEvent.body);
            
            const result = await appointmentCreator.create(payload);

            return {
                statusCode: 201, 
                body: JSON.stringify(result),
            };
        }

        // 3. **LÓGICA HTTP GET**: Listado de estado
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