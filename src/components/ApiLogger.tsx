'use client';

import { useState, useEffect } from 'react';

interface ApiLog {
    id: string;
    timestamp: string;
    method: string;
    endpoint: string;
    body?: any;
    status: number;
    response?: any;
}

export default function ApiLogger() {
    const [logs, setLogs] = useState<ApiLog[]>([]);
    const [isOpen, setIsOpen] = useState(true);

    useEffect(() => {
        const fetchLogs = async () => {
            try {
                const res = await fetch('/api/debug/requests');
                if (res.ok) {
                    const data = await res.json();
                    setLogs(data);
                }
            } catch (error) {
                console.error('Failed to fetch logs', error);
            }
        };

        // Poll every 2 seconds
        const interval = setInterval(fetchLogs, 2000);
        fetchLogs(); // Initial fetch

        return () => clearInterval(interval);
    }, []);

    if (!isOpen) {
        return (
            <button
                onClick={() => setIsOpen(true)}
                className="fixed bottom-4 right-4 bg-black text-white px-4 py-2 rounded-full shadow-lg text-sm font-mono z-50 hover:bg-gray-800 transition-colors"
            >
                Show API Logs
            </button>
        );
    }

    return (
        <div className="fixed bottom-0 left-0 right-0 h-64 bg-gray-900 text-green-400 font-mono text-xs border-t-4 border-gray-700 shadow-2xl z-50 flex flex-col">
            <div className="flex justify-between items-center px-4 py-2 bg-gray-800 border-b border-gray-700">
                <span className="font-bold">⚡ Uber API Live Activity (Demo Mode)</span>
                <div className="flex gap-2">
                    <span className="text-gray-400 text-[10px] self-center">Polling...</span>
                    <button
                        onClick={() => setIsOpen(false)}
                        className="text-gray-400 hover:text-white"
                    >
                        ▼ Hide
                    </button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-2">
                {logs.length === 0 ? (
                    <div className="text-gray-500 italic">Waiting for API requests...</div>
                ) : (
                    logs.map((log) => (
                        <div key={log.id} className="border-b border-gray-800 pb-2 last:border-0">
                            <div className="flex gap-2">
                                <span className="text-gray-500">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                                <span className={`font-bold ${log.method === 'GET' ? 'text-blue-400' :
                                        log.method === 'POST' ? 'text-green-400' :
                                            'text-yellow-400'
                                    }`}>{log.method}</span>
                                <span className="text-white">{log.endpoint}</span>
                                <span className={log.status >= 400 ? 'text-red-500' : 'text-green-500'}>
                                    {log.status}
                                </span>
                            </div>
                            {log.body && (
                                <div className="ml-20 text-gray-400 truncate">
                                    Payload: {JSON.stringify(log.body)}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}
