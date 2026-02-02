export enum LogSeverity {
    INFO = "INFO",
    WARNING = "WARNING",
    ERROR = "ERROR",
    CRITICAL = "CRITICAL",
}

export interface Log {
    id: number;
    timestamp: string;
    message: string;
    severity: LogSeverity;
    source: string;
    created_at: string;
}

export interface LogCreate {
    message: string;
    severity: LogSeverity;
    source: string;
    timestamp?: string;
}

export interface LogUpdate extends Partial<LogCreate> { }

export interface LogStats {
    date: string;
    severity: string;
    count: number;
}

export interface SourceStats {
    source: string;
    count: number;
}
