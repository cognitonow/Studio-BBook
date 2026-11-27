
'use client';

import { Provider } from '@/lib/types';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Rocket, FileText, Briefcase, Award, Plus, Calendar, MessageSquare, Star } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

interface ProviderDashboardProps {
  provider: Provider;
}

export function ProviderDashboard({ provider }: ProviderDashboardProps) {
    const isProfileComplete = provider.services && provider.services.length > 0 && provider.bio && provider.portfolio && provider.portfolio.length > 0;

    return (
        <div className="container mx-auto px-4 py-8 space-y-8">
            <div className="flex justify-between items-start">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Welcome, {provider.name}!</h1>
                    <p className="text-muted-foreground">Here is your dashboard to manage your business.</p>
                </div>
                <Button asChild variant="outline">
                    <Link href={`/provider/${provider.id}`}>
                        View Public Profile
                    </Link>
                </Button>
            </div>

            {!isProfileComplete && (
                <Alert>
                    <Rocket className="h-4 w-4" />
                    <AlertTitle>Complete Your Profile!</AlertTitle>
                    <AlertDescription>
                        You are almost ready to start getting bookings. Complete your business information, services, and portfolio to get started.
                    </AlertDescription>
                </Alert>
            )}

            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Services</CardTitle>
                            <Briefcase className="h-6 w-6 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-4">Manage the services you offer to clients.</p>
                        {provider.services && provider.services.length > 0 ? (
                            <ul className="list-disc list-inside">
                                {provider.services.slice(0, 3).map((service) => <li key={service.id}>{service.name}</li>)}
                            </ul>
                        ) : (
                            <p className="text-sm text-red-500">No services added yet.</p>
                        )}
                         <Button asChild className="mt-4 w-full">
                            <Link href="/auth/provider-signup/services">
                                {provider.services && provider.services.length > 0 ? 'Manage Services' : 'Add a Service'}
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Portfolio</CardTitle>
                            <Award className="h-6 w-6 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-4">Showcase your best work to attract clients.</p>
                        {provider.portfolio && provider.portfolio.length > 0 ? (
                            <div className="grid grid-cols-3 gap-2">
                                {provider.portfolio.slice(0, 3).map((item, index) => (
                                     <div key={index} className="relative h-24 w-full rounded-lg overflow-hidden">
                                        <Image src={item.imageUrl} alt={item.caption || 'Portfolio image'} fill className="object-cover" />
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <p className="text-sm text-red-500">Your portfolio is empty.</p>
                        )}
                        <Button asChild size="sm" variant="outline" className="mt-4">
                            <Link href={`/auth/provider-signup/portfolio`}>
                                <Plus size={16} className="mr-2" />
                                {provider.portfolio && provider.portfolio.length > 0 ? 'Manage Portfolio' : 'Add to Portfolio'}
                            </Link>
                        </Button>
                    </CardContent>
                </Card>

                 <Card>
                    <CardHeader>
                        <div className="flex items-center justify-between">
                            <CardTitle>Business Information</CardTitle>
                            <FileText className="h-6 w-6 text-muted-foreground" />
                        </div>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground mb-4">Keep your business details up to date.</p>
                        <p className="truncate">{provider.bio || 'No bio provided.'}</p>
                         <Button asChild size="sm" variant="outline" className="mt-4">
                            <Link href="/auth/provider-signup/business-info">
                                <Plus size={16} className="mr-2" />
                                Edit Information
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>

            <div className="grid gap-6 md:grid-cols-2">
                 <Card>
                    <CardHeader>
                        <CardTitle>Upcoming Bookings</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p>You have no upcoming bookings.</p>
                        <Button asChild variant="secondary" className="mt-4">
                            <Link href="/bookings">
                               <Calendar className="mr-2 h-4 w-4" /> View All Bookings
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
                <Card>
                    <CardHeader>
                        <CardTitle>Recent Activity</CardTitle>
                    </CardHeader>
                    <CardContent>
                        <p className="text-muted-foreground">No recent activity to display.</p>
                    </CardContent>
                </Card>
            </div>
        </div>
    );
}
