import React, { useContext } from 'react';
import { DialogContext } from './';
import { useDeepCompareEffect } from '@/plugins/useDeepCompareEffect';

export default ({ children }: { children: React.ReactNode }) => {
    const { setFooter } = useContext(DialogContext);

    useDeepCompareEffect(() => {
        setFooter(
            <div
                className={'px-6 py-3 flex items-center justify-end space-x-3 rounded-b'}
                style={{
                    background: 'var(--aeth-card-header-bg)',
                    borderTop: '1px solid var(--aeth-card-border)',
                    color: 'var(--aeth-text)',
                }}
            >
                {children}
            </div>
        );
    }, [children]);

    return null;
};
