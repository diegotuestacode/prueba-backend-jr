
export interface IEventBridgeService {
    putEvent(source: string, detailType: string, detail: any): Promise<void>;
}