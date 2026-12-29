import React from 'react';
import tw from 'twin.macro';
import styled from 'styled-components/macro';

const Column = styled.div`
    ${tw`md:w-1/2 h-full`};
    border: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-bg);
    box-shadow: var(--aeth-card-shadow);
`;

const Row = styled.div<{ $odd?: boolean }>`
    ${tw`flex py-4 px-6`};
    ${(props) =>
        props.$odd &&
        `
        background: var(--aeth-bg-soft);
    `};
`;

const Heading = styled.h2`
    ${tw`py-4 px-6 font-bold`};
    border-bottom: 1px solid var(--aeth-card-border);
    background: var(--aeth-card-header-bg);
    color: var(--aeth-text-heading);
    text-shadow: var(--aeth-heading-shadow);
`;

const examples: Array<[string, string]> = [
    ['*/5 * * * *', 'every 5 minutes'],
    ['0 */1 * * *', 'every hour'],
    ['0 8-12 * * *', 'hour range'],
    ['0 0 * * *', 'once a day'],
    ['0 0 * * MON', 'every Monday'],
];

const specialCharacters: Array<[string, string]> = [
    ['*', 'any value'],
    [',', 'value list separator'],
    ['-', 'range values'],
    ['/', 'step values'],
];

export default () => {
    return (
        <>
            <Column>
                <div css={tw`flex flex-col`}>
                    <Heading>Examples</Heading>
                    {examples.map(([expression, description], index) => (
                        <Row key={expression} $odd={index % 2 === 0}>
                            <div css={tw`w-1/2 font-mono`}>{expression}</div>
                            <div css={tw`w-1/2`}>{description}</div>
                        </Row>
                    ))}
                </div>
            </Column>
            <Column>
                <div css={tw`flex flex-col`}>
                    <Heading>Special Characters</Heading>
                    {specialCharacters.map(([character, description], index) => (
                        <Row key={character} $odd={index % 2 === 0}>
                            <div css={tw`w-1/2 font-mono`}>{character}</div>
                            <div css={tw`w-1/2`}>{description}</div>
                        </Row>
                    ))}
                </div>
            </Column>
        </>
    );
};
