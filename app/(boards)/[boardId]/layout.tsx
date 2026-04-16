'use client';

import React, { ReactNode } from 'react';

export const dynamicParams = true; // Allow any dynamic segment

interface BoardDetailLayoutProps {
    children: ReactNode;
}

export default function BoardDetailLayout({ children }: BoardDetailLayoutProps) {
    return <>{children}</>;
}
