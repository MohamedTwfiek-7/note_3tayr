'use client';

import dynamic from 'next/dynamic';
import React from 'react';

// Dynamically import BoardList with SSR disabled to prevent hydration mismatch
// (localStorage is not available on server, causing mismatch between server and client render)
const BoardList = dynamic(
  () => import('@/components/BoardList/BoardList').then(mod => mod.BoardList),
  { ssr: false }
);

export default function Home() {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <BoardList />
      </div>
    </div>
  );
}
