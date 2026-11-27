'use client';
import React from 'react';

import {useEffect, useState} from 'react';
import {useUserStore} from '@/hooks/use-user-store';
import {getClientDashboardData, getProviderDashboardData} from '@/app/actions/dashboard';
import {ClientDashboard} from '@/components/dashboard/client-dashboard';
import {ProviderDashboard} from '@/components/dashboard/provider-dashboard';
import {ClientDashboardData, Provider, ProviderDashboardData, UserRole} from '@/lib/types';
import {getProviderByUserId} from '@/app/actions/providers';

export const dynamic = 'force-dynamic';

export default function DashboardPage() {
  const {user, isLoading: authLoading} = useUserStore();
  const [dashboardData, setDashboardData] = useState<ClientDashboardData | ProviderDashboardData | null>(null);
  const [providerData, setProviderData] = useState<Provider | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (authLoading) return;

    const fetchData = async () => {
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        let data;
        if (user.role === UserRole.User) {
          data = await getClientDashboardData();
        } else if (user.role === UserRole.Provider) {
          data = await getProviderDashboardData();
          const provider = await getProviderByUserId(user.uid);
          setProviderData(provider);
        }
        setDashboardData(data || null);
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, authLoading]);

  if (loading || authLoading) {
    return <p>Loading dashboard...</p>;
  }

  if (!user) {
    return <p>Please log in to see your dashboard.</p>;
  }

  if (!dashboardData) {
    return <p>No dashboard data available.</p>;
  }

  return (
    <div>
      {user.role === UserRole.User ? (
        <ClientDashboard dashboardData={dashboardData as ClientDashboardData} />
      ) : (
        providerData ? (
          <ProviderDashboard provider={providerData} />
        ) : (
          <div className="container mx-auto px-4 py-8">
            <p className="text-red-500">Provider data unavailable — please contact support or try again later.</p>
          </div>
        )
      )}
    </div>
  );
}
