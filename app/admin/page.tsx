import type {Metadata} from 'next';
import {AdminGate} from '@/components/admin/AdminGate';

export const metadata: Metadata = {
  title: 'Admin Console',
  description: 'Protected operations portal for Ten10 Cocktails.',
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function AdminPage() {
  return <AdminGate />;
}
