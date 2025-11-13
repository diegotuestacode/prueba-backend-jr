// src/infrastructure/aws/EventBridgeService.ts
import { EventBridgeClient, PutEventsCommand } from "@aws-sdk/client-eventbridge";
import { IEventBridgeService } from './IEventBridgeService';

export class EventBridgeService implements IEventBridgeService {
  private client: EventBridgeClient;
  private eventBusName: string;

  constructor() {
    this.client = new EventBridgeClient({ region: process.env.AWS_REGION || 'us-east-1' });
    this.eventBusName = process.env.EVENT_BUS_NAME || 'AppointmentEventBus';
  }

  public async putEvent(source: string, detailType: string, detail: any): Promise<void> {
    const entries = [{
      Source: source,
      DetailType: detailType,
      Detail: JSON.stringify(detail),
      EventBusName: this.eventBusName
    }];

    const cmd = new PutEventsCommand({ Entries: entries });
    const res = await this.client.send(cmd);
    console.log('EventBridge putEvent response:', res);
    if (res.FailedEntryCount && res.FailedEntryCount > 0) {
      console.warn('Al menos un evento falló al enviarse a EventBridge', res);
    }
  }
}
