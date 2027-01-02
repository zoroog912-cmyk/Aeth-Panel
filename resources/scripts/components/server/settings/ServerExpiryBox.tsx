import React, { useEffect, useState } from 'react';
import styled from 'styled-components/macro';
import { format } from 'date-fns';
import { ServerContext } from '@/state/server';
import TitledGreyBox from '@/components/elements/TitledGreyBox';

type Tone = 'neutral' | 'pending' | 'offline';

interface CountdownParts {
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
}

const DAY_IN_MS = 86_400_000;
const SOON_THRESHOLD_IN_MS = DAY_IN_MS;

const getCountdownParts = (remaining: number): CountdownParts => {
    const totalSeconds = Math.max(0, Math.floor(remaining / 1000));

    return {
        days: Math.floor(totalSeconds / 86400),
        hours: Math.floor((totalSeconds % 86400) / 3600),
        minutes: Math.floor((totalSeconds % 3600) / 60),
        seconds: totalSeconds % 60,
    };
};

const pad = (value: number): string => value.toString().padStart(2, '0');

const Shell = styled.div<{ $tone: Tone }>`
    padding: 16px;
    border-radius: 16px;
    border: 1px solid var(--aeth-tone-${({ $tone }) => $tone}-border);
    background: linear-gradient(145deg, var(--aeth-tone-${({ $tone }) => $tone}-bg), transparent 85%),
        var(--aeth-card-header-bg);
    box-shadow: inset 0 1px 0 var(--aeth-card-highlight);
`;

const StatusRow = styled.div`
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-bottom: 14px;
`;

const StatusPill = styled.span<{ $tone: Tone }>`
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 4px 9px;
    border-radius: 999px;
    border: 1px solid var(--aeth-tone-${({ $tone }) => $tone}-border);
    background: var(--aeth-tone-${({ $tone }) => $tone}-bg);
    color: var(--aeth-tone-${({ $tone }) => $tone}-text);
    font-size: 10px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: 0.1em;
    text-transform: uppercase;
`;

const StatusDot = styled.span<{ $tone: Tone }>`
    flex: none;
    width: 7px;
    height: 7px;
    border-radius: 999px;
    background: var(--aeth-tone-${({ $tone }) => $tone}-dot);
    box-shadow: 0 0 0 3px var(--aeth-tone-${({ $tone }) => $tone}-bg);
`;

const ExpiryDate = styled.span`
    color: var(--aeth-text-muted);
    font-size: 12px;
    font-weight: 600;
    line-height: 1.4;
`;

const CountdownGrid = styled.div`
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;

    @media (max-width: 420px) {
        gap: 6px;
    }
`;

const UnitBox = styled.div`
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 4px;
    min-height: 72px;
    padding: 10px 4px;
    border-radius: 13px;
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    box-shadow: inset 0 1px 0 var(--aeth-card-highlight);
`;

const UnitValue = styled.span`
    color: var(--aeth-text-heading);
    font-size: 25px;
    font-weight: 700;
    line-height: 1;
    letter-spacing: -0.02em;
    font-variant-numeric: tabular-nums;

    @media (max-width: 420px) {
        font-size: 21px;
    }
`;

const UnitLabel = styled.span`
    color: var(--aeth-text-muted);
    font-size: 10px;
    font-weight: 700;
    line-height: 1.2;
    letter-spacing: 0.12em;
    text-transform: uppercase;
`;

const Description = styled.p`
    margin: 0;
    color: var(--aeth-text-muted);
    font-size: 13px;
    line-height: 1.6;
`;

const Note = styled.p`
    margin: 12px 0 0;
    color: var(--aeth-text-muted);
    font-size: 11.5px;
    line-height: 1.55;
`;

const ServerExpiryBox = () => {
    const expiresAt = ServerContext.useStoreState((state) => state.server.data!.expiresAt);
    const [now, setNow] = useState(() => Date.now());

    useEffect(() => {
        if (!expiresAt) {
            return;
        }

        setNow(Date.now());

        const interval = window.setInterval(() => {
            setNow(Date.now());
        }, 1000);

        return () => window.clearInterval(interval);
    }, [expiresAt]);

    if (!expiresAt) {
        return (
            <TitledGreyBox title={'Server Expiry'}>
                <Shell $tone={'neutral'}>
                    <StatusRow>
                        <StatusPill $tone={'neutral'}>
                            <StatusDot $tone={'neutral'} />
                            No expiry set
                        </StatusPill>
                    </StatusRow>
                    <Description>
                        No expiration date is set for this server. Contact an administrator if you have questions
                        about your service.
                    </Description>
                </Shell>
            </TitledGreyBox>
        );
    }

    const remaining = expiresAt.getTime() - now;
    const expired = remaining <= 0;
    const soon = !expired && remaining <= SOON_THRESHOLD_IN_MS;
    const tone: Tone = expired ? 'offline' : soon ? 'pending' : 'neutral';
    const countdown = getCountdownParts(remaining);
    const formattedDate = format(expiresAt, "MMM d, yyyy 'at' h:mm a");

    return (
        <TitledGreyBox title={'Server Expiry'}>
            <Shell $tone={tone}>
                <StatusRow>
                    <StatusPill $tone={tone}>
                        <StatusDot $tone={tone} />
                        {expired ? 'Expired' : soon ? 'Expiring soon' : 'Active'}
                    </StatusPill>
                    <ExpiryDate title={expiresAt.toLocaleString()}>Expires {formattedDate}</ExpiryDate>
                </StatusRow>
                {expired ? (
                    <Description>
                        This server passed its expiry date on {formattedDate}. Contact an administrator to renew it.
                    </Description>
                ) : (
                    <>
                        <CountdownGrid>
                            <UnitBox>
                                <UnitValue>{pad(countdown.days)}</UnitValue>
                                <UnitLabel>Days</UnitLabel>
                            </UnitBox>
                            <UnitBox>
                                <UnitValue>{pad(countdown.hours)}</UnitValue>
                                <UnitLabel>Hours</UnitLabel>
                            </UnitBox>
                            <UnitBox>
                                <UnitValue>{pad(countdown.minutes)}</UnitValue>
                                <UnitLabel>Minutes</UnitLabel>
                            </UnitBox>
                            <UnitBox>
                                <UnitValue>{pad(countdown.seconds)}</UnitValue>
                                <UnitLabel>Seconds</UnitLabel>
                            </UnitBox>
                        </CountdownGrid>
                        <Note>
                            {soon
                                ? 'Less than 24 hours remaining. Contact an administrator to renew this server.'
                                : 'Time remaining until this server expires.'}
                        </Note>
                    </>
                )}
            </Shell>
        </TitledGreyBox>
    );
};

export default ServerExpiryBox;
