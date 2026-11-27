'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useProviderSignUpStore, PortfolioItem } from '@/hooks/use-provider-signup-store';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { ArrowRight, Plus, UploadCloud, Trash2, Star, Link as LinkIcon } from 'lucide-react';
import Image from 'next/image';
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from '@dnd-kit/core';
import { arrayMove, SortableContext, useSortable, rectSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

function SortablePortfolioItem({ item, setAsCover, removeItem, brokenImages, setBrokenImages }: {
    item: PortfolioItem;
    setAsCover: (id: string) => void;
    removeItem: (id: string) => void;
    brokenImages: Record<string, boolean>;
    setBrokenImages: (record: Record<string, boolean>) => void;
}) {
    const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: item.id });
    const style = {
        transform: CSS.Transform.toString(transform),
        transition,
    };

    const isUploading = item.status === 'uploading';

    return (
        <div ref={setNodeRef} style={style} {...attributes} {...listeners} data-cover={item.isCover} className="relative aspect-square rounded-lg overflow-hidden group border-2 border-transparent data-[cover=true]:border-primary">
            <Image
                src={brokenImages[item.id] ? 'https://placehold.co/300x300/EEE/31343C?text=Error' : (item.url || 'https://placehold.co/300x300/EEE/31343C?text=Processing')}
                alt={item.caption || 'Portfolio item'}
                fill
                className="object-cover transition-transform group-hover:scale-105"
                onError={() => setBrokenImages({ ...brokenImages, [item.id]: true })}
            />
            {isUploading && (
                <div className="absolute inset-0 bg-black/50 flex flex-col items-center justify-center">
                    <p className="text-white text-sm">Uploading...</p>
                    <Progress value={item.progress || 0} className="w-3/4 mt-2 h-1" />
                </div>
            )}
            {item.status === 'error' && (
                 <div className="absolute inset-0 bg-red-900/80 flex flex-col items-center justify-center p-2 text-center">
                    <p className="text-white text-xs font-semibold">Upload Failed</p>
                    <p className="text-white/80 text-[10px] leading-tight mt-1 truncate">{item.caption}</p>
                </div>
            )}
            {!isUploading && item.status !== 'error' && (
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-2">
                     <div className="flex justify-end gap-1">
                        <Button size="icon" variant="outline" onClick={() => setAsCover(item.id)} className={item.isCover ? 'bg-primary text-primary-foreground' : 'bg-black/50 text-white'}>
                            <Star className="h-3 w-3" />
                        </Button>
                        <Button size="icon" variant="destructive" onClick={() => removeItem(item.id)}>
                            <Trash2 className="h-3 w-3" />
                        </Button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default function PortfolioManagementPage() {
    const router = useRouter();
    const { portfolio, setPortfolio, updatePortfolioItem } = useProviderSignUpStore();
    const [socialLink, setSocialLink] = useState('');
    const [error, setError] = useState('');
    const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
    const fileInputRef = useRef<HTMLInputElement>(null);
    const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 5 } }));

    useEffect(() => {
        return () => {
            const currentPortfolio = useProviderSignUpStore.getState().portfolio;
            currentPortfolio.forEach(item => {
                if (item.url && item.url.startsWith('blob:')) {
                    URL.revokeObjectURL(item.url);
                }
            });
        };
    }, []);

    const uploadFile = async (file: File, itemId: string, blobUrl: string) => {
        updatePortfolioItem(itemId, { status: 'uploading', progress: 0 });

        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 30000); // 30-second timeout

        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData,
                signal: controller.signal,
            });

            clearTimeout(timeoutId);

            if (!response.ok) {
                let errorMsg = 'Upload failed due to a server error.';
                try {
                    const errorData = await response.json();
                    errorMsg = errorData.error || errorMsg;
                } catch (jsonError) {
                    errorMsg = `Upload failed: ${response.statusText}`;
                }
                throw new Error(errorMsg);
            }

            const { url } = await response.json();
            updatePortfolioItem(itemId, { url, status: 'completed', progress: 100 });
        } catch (err: unknown) {
            clearTimeout(timeoutId);
            let errorMessage = 'An unexpected error occurred during upload.';
            if (err instanceof Error) {
                errorMessage = err.name === 'AbortError' ? 'Upload timed out. Please try again.' : err.message;
            }
            console.error('Upload error:', err);
            updatePortfolioItem(itemId, { status: 'error', caption: errorMessage });
        } finally {
            URL.revokeObjectURL(blobUrl);
        }
    };

    const handleFileUpload = (files: FileList | null) => {
        if (!files) return;

        const validationErrors: string[] = [];
        const newItems: PortfolioItem[] = [];
        const filesToUpload: { file: File, itemId: string, blobUrl: string }[] = [];

        for (const file of Array.from(files)) {
            if (!['image/png', 'image/jpeg', 'image/gif', 'image/webp', 'image/svg+xml'].includes(file.type)) {
                validationErrors.push(`${file.name}: Invalid file type.`);
                continue;
            }
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                validationErrors.push(`${file.name}: Exceeds 5MB limit.`);
                continue;
            }

            const itemId = `temp-${Date.now()}-${Math.random()}`;
            const blobUrl = URL.createObjectURL(file);

            newItems.push({
                id: itemId,
                type: 'image',
                url: blobUrl,
                caption: '',
                isCover: false,
                status: 'queued',
            });

            filesToUpload.push({ file, itemId, blobUrl });
        }

        if (validationErrors.length > 0) {
            setError(validationErrors.join('\n'));
            newItems.forEach(item => URL.revokeObjectURL(item.url));
            return;
        }

        setError('');
        setPortfolio([...portfolio, ...newItems]);
        filesToUpload.forEach(({ file, itemId, blobUrl }) => uploadFile(file, itemId, blobUrl));
    };

    const addSocialLink = () => {
        const trimmedLink = socialLink.trim();
        if (!trimmedLink) {
            setError('Please enter a URL.');
            return;
        }

        try {
            const url = new URL(trimmedLink);
            if (!['http:', 'https:'].includes(url.protocol) || !url.hostname) {
                throw new Error('Invalid URL structure.');
            }
        } catch (e) {
            setError('Please enter a valid URL (e.g., https://instagram.com/your-profile).');
            return;
        }

        setError('');
        const newItem: PortfolioItem = {
            id: `social-${Date.now()}`,
            type: 'embed',
            url: trimmedLink,
            caption: trimmedLink,
            isCover: false,
        };
        setPortfolio([...portfolio, newItem]);
        setSocialLink('');
    };

    const removeItem = (id: string) => {
        const item = portfolio.find(p => p.id === id);
        if(item && item.url.startsWith('blob:')){
            URL.revokeObjectURL(item.url);
        }
        setPortfolio(portfolio.filter(p => p.id !== id));
    };

    const setAsCover = (id: string) => {
        setPortfolio(portfolio.map(p => ({ ...p, isCover: p.id === id })));
    };

    const handleDragEnd = (event: any) => {
        const { active, over } = event;
        if (!over) return;

        if (active.id !== over.id) {
            const oldIndex = portfolio.findIndex(p => p.id === active.id);
            const newIndex = portfolio.findIndex(p => p.id === over.id);
            if (oldIndex !== -1 && newIndex !== -1) {
                setPortfolio(arrayMove(portfolio, oldIndex, newIndex));
            }
        }
    };

    const handleNext = () => {
        if (portfolio.some(item => item.status === 'uploading')) {
            setError("Please wait for all uploads to complete.");
            return;
        }
        if (portfolio.length === 0) {
            setError("Please add at least one item to your portfolio.");
            return;
        }
        if (!portfolio.some(item => item.isCover)) {
            setError("Please select a cover image for your portfolio.");
            return;
        }
        router.push('/auth/provider-signup/complete');
    }

    return (
        <div className="min-h-screen bg-background text-foreground p-4 sm:p-8">
            <div className="container mx-auto">
                <div className="w-full max-w-4xl mx-auto">
                    <Progress value={85} className="mb-4" />
                    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
                        <h1 className="text-3xl md:text-4xl font-bold tracking-tight mb-4 sm:mb-0">Build Your Portfolio</h1>
                    </div>

                    <Card className="mb-8">
                        <CardHeader>
                            <CardTitle>Showcase Your Work</CardTitle>
                            <CardDescription>Upload images of your work or link to social media profiles.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-6">
                                <div 
                                    className="border-2 border-dashed border-muted-foreground/30 rounded-lg p-8 flex flex-col items-center justify-center text-center cursor-pointer hover:bg-muted/50 transition-colors"
                                    onClick={() => fileInputRef.current?.click()}
                                >
                                    <UploadCloud className="w-12 h-12 text-muted-foreground mb-4" />
                                    <h3 className="text-lg font-semibold">Drag & Drop or Click to Upload</h3>
                                    <p className="text-muted-foreground text-sm">PNG, JPG, GIF, WEBP, or SVG (max 5MB)</p>
                                    <Input 
                                        ref={fileInputRef}
                                        type="file" 
                                        multiple 
                                        accept="image/png,image/jpeg,image/gif,image/webp,image/svg+xml"
                                        className="hidden"
                                        onChange={(e) => handleFileUpload(e.target.files)}
                                    />
                                </div>
                                
                                <div className="flex items-center gap-4">
                                    <div className="flex-grow border-t border-muted-foreground/20"></div>
                                    <span className="text-muted-foreground text-sm">OR</span>
                                    <div className="flex-grow border-t border-muted-foreground/20"></div>
                                </div>

                                <div className="flex gap-2">
                                    <Input 
                                        type="url" 
                                        placeholder="https://instagram.com/your-profile"
                                        value={socialLink}
                                        onChange={(e) => setSocialLink(e.target.value)}
                                    />
                                    <Button onClick={addSocialLink} variant="outline">
                                        <LinkIcon className="mr-2 h-4 w-4" /> Add Link
                                    </Button>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {error && (
                        <Alert variant="destructive" className="mb-8">
                            <AlertDescription>{error}</AlertDescription>
                        </Alert>
                    )}

                    <Card>
                        <CardHeader>
                            <CardTitle>Your Portfolio</CardTitle>
                            <CardDescription>Drag to reorder. The first item marked with a star will be your cover.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            {portfolio.length > 0 ? (
                                <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
                                    <SortableContext items={portfolio.map(p => p.id)} strategy={rectSortingStrategy}>
                                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                                            {portfolio.map((item) => (
                                                <SortablePortfolioItem 
                                                    key={item.id} 
                                                    item={item} 
                                                    setAsCover={setAsCover} 
                                                    removeItem={removeItem} 
                                                    brokenImages={brokenImages}
                                                    setBrokenImages={setBrokenImages} 
                                                />
                                            ))}
                                        </div>
                                    </SortableContext>
                                </DndContext>
                            ) : (
                                <div className="text-center py-12 text-muted-foreground">
                                    <p>Your portfolio is currently empty.</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>

                    <div className="flex justify-between mt-8">
                        <Button variant="outline" onClick={() => router.back()}>
                            Back
                        </Button>
                        <Button size="lg" onClick={handleNext}>
                            Finish & View Dashboard
                            <ArrowRight className="ml-2 h-4 w-4" />
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
}
