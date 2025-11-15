import { useState } from 'react';
import DashboardLayout from './DashboardLayout';
import VendorsTab from './VendorsTab';
import AllItemsTab from './AllItemsTab';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<'vendors' | 'items'>('vendors');

  return (
    <DashboardLayout activeTab={activeTab} onTabChange={setActiveTab}>
      {activeTab === 'vendors' ? <VendorsTab /> : <AllItemsTab />}
    </DashboardLayout>
  );
}
