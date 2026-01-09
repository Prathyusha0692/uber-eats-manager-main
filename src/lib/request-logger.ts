export interface ApiLog {
    id: string;
    timestamp: string;
    method: string;
    endpoint: string;
    body?: any;
    status: number;
    response?: any;
}

class RequestLogger {
    private logs: ApiLog[] = [];
    private maxLogs = 50;

    addLog(method: string, endpoint: string, body?: any, status: number = 200, response?: any) {
        const log: ApiLog = {
            id: Math.random().toString(36).substring(7),
            timestamp: new Date().toISOString(),
            method,
            endpoint,
            body,
            status,
            response
        };

        this.logs.unshift(log); // Add to beginning

        if (this.logs.length > this.maxLogs) {
            this.logs = this.logs.slice(0, this.maxLogs);
        }

        return log;
    }

    getLogs() {
        return this.logs;
    }

    clearLogs() {
        this.logs = [];
    }
}

export const requestLogger = new RequestLogger();
