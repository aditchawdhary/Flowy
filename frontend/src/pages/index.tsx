import dynamic from 'next/dynamic';

// AppShell uses ReactFlow which requires browser APIs — disable SSR
const AppShell = dynamic(() => import('@/components/layout/AppShell'), { ssr: false });

export default function Home() {
  return <AppShell />;
}
