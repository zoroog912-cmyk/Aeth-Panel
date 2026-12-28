export type PublicServerState = 'running' | 'starting' | 'stopping' | 'offline' | 'suspended' | string;

export interface PublicServerStatus {
    uuid: string;
    identifier: string;
    name: string;
    state: PublicServerState;
    running: boolean;
    suspended: boolean;
    ip: string | null;
    port: number | null;
    uptime: number;
    checkedAt: string;
}

export class ServerStatusError extends Error {
    status?: number;

    constructor(message: string, status?: number) {
        super(message);
        this.name = 'ServerStatusError';
        this.status = status;
    }
}

export default async (uuid: string): Promise<PublicServerStatus> => {
    let response: Response;
    try {
        response = await fetch(`/api/status/${encodeURIComponent(uuid)}`, {
            headers: { Accept: 'application/json' },
            credentials: 'same-origin',
            cache: 'no-store',
        });
    } catch {
        throw new ServerStatusError('Unable to reach the status service. Please try again.');
    }

    if (!response.ok) {
        throw new ServerStatusError(
            response.status === 404 ? 'We could not find a server with that ID.' : 'Unable to load server status.',
            response.status
        );
    }

    const { data } = await response.json();

    return {
        uuid: data.uuid,
        identifier: data.identifier,
        name: data.name,
        state: data.state,
        running: !!data.running,
        suspended: !!data.suspended,
        ip: data.ip ?? null,
        port: data.port ?? null,
        uptime: Number(data.uptime) || 0,
        checkedAt: data.checked_at,
    };
};
