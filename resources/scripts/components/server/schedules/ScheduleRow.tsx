import React from 'react';
import { Schedule } from '@/api/server/schedules/getServerSchedules';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCalendarAlt } from '@fortawesome/free-solid-svg-icons';
import { format } from 'date-fns';
import tw from 'twin.macro';
import styled, { css } from 'styled-components/macro';
import ScheduleCronRow from '@/components/server/schedules/ScheduleCronRow';

type Tone = 'online' | 'pending' | 'neutral';

const StatusPill = styled.p<{ $tone: Tone }>`
    ${tw`py-1 px-3 rounded-full text-xs uppercase border`};
    ${(props) => css`
        background: var(--aeth-tone-${props.$tone}-bg);
        color: var(--aeth-tone-${props.$tone}-text);
        border-color: var(--aeth-tone-${props.$tone}-border);
    `};
`;

export default ({ schedule }: { schedule: Schedule }) => (
    <>
        <div css={tw`hidden md:block`}>
            <FontAwesomeIcon icon={faCalendarAlt} fixedWidth />
        </div>
        <div css={tw`flex-1 md:ml-4`}>
            <p>{schedule.name}</p>
            <p css={tw`text-xs text-neutral-400`}>
                Last run at: {schedule.lastRunAt ? format(schedule.lastRunAt, "MMM do 'at' h:mma") : 'never'}
            </p>
        </div>
        <div>
            <StatusPill
                $tone={schedule.isActive ? (schedule.isProcessing ? 'pending' : 'online') : 'neutral'}
                css={tw`sm:hidden`}
            >
                {schedule.isActive ? 'Active' : 'Inactive'}
            </StatusPill>
        </div>
        <ScheduleCronRow cron={schedule.cron} css={tw`mx-auto sm:mx-8 w-full sm:w-auto mt-4 sm:mt-0`} />
        <div>
            <StatusPill
                $tone={
                    schedule.isActive && !schedule.isProcessing
                        ? 'online'
                        : schedule.isProcessing
                        ? 'pending'
                        : 'neutral'
                }
                css={tw`hidden sm:block`}
            >
                {schedule.isProcessing ? 'Processing' : schedule.isActive ? 'Active' : 'Inactive'}
            </StatusPill>
        </div>
    </>
);
