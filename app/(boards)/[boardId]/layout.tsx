'use client';

import React, { ReactNode } from 'react';

export const dynamicParams = true;
export const dynamic = 'force-dynamic';

interface BoardDetailLayoutProps {
    children: ReactNode;
}

export default function BoardDetailLayout({ children }: BoardDetailLayoutProps) {
    return <>{children}</>;
}
