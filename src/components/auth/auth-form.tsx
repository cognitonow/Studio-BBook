'use client';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

interface AuthField {
    id: string;
    type: string;
    label: string;
    placeholder: string;
    value: string;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

interface AuthFormProps {
    title: string;
    subtitle: string;
    fields: AuthField[];
    submitButtonText: string;
    onSubmit: (e: React.FormEvent) => Promise<void>;
    isLoading: boolean;
    footerText: string;
    footerLinkText: string;
    onFooterLinkClick: () => void;
}

export function AuthForm({
    title,
    subtitle,
    fields,
    submitButtonText,
    onSubmit,
    isLoading,
    footerText,
    footerLinkText,
    onFooterLinkClick,
}: AuthFormProps) {
    return (
        <div className="flex items-center justify-center h-full">
            <div className="w-full max-w-md p-8 space-y-6 bg-card rounded-lg shadow-md">
                <div className="text-center">
                    <h1 className="text-3xl font-bold">{title}</h1>
                    <p className="text-muted-foreground">{subtitle}</p>
                </div>
                <form onSubmit={onSubmit} className="space-y-6">
                    {fields.map((field) => (
                        <div key={field.id} className="space-y-2">
                            <Label htmlFor={field.id}>{field.label}</Label>
                            <Input
                                id={field.id}
                                type={field.type}
                                placeholder={field.placeholder}
                                required
                                value={field.value}
                                onChange={field.onChange}
                            />
                        </div>
                    ))}
                    <Button type="submit" className="w-full" disabled={isLoading}>
                        {isLoading ? 'Loading...' : submitButtonText}
                    </Button>
                </form>
                <div className="text-center text-sm">
                    {footerText}{" "}
                    <button onClick={onFooterLinkClick} className="font-medium text-primary hover:underline">
                        {footerLinkText}
                    </button>
                </div>
            </div>
        </div>
    );
}
