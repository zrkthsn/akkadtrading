import React, { useState, useEffect } from 'react';
import { Loader2, Camera } from 'lucide-react';

interface LazyImageProps {
    id: string;
    fetcher: (id: string, type: 'primary' | 'sub') => Promise<string | string[]>;
    src?: string; // Optional: if provided, skip the fetch and render directly
    type?: 'primary' | 'sub';
    className?: string;
    alt?: string;
    placeholderClassName?: string;
    icon?: React.ReactNode;
}

export const LazyImage: React.FC<LazyImageProps> = ({
    id,
    fetcher,
    src,
    type = 'primary',
    className = "",
    alt = "Image",
    placeholderClassName = "",
    icon
}) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(false);

    useEffect(() => {
        // If a src is already provided, skip the DB fetch entirely
        if (src) {
            setImageUrl(src);
            setLoading(false);
            setError(false);
            return;
        }

        let mounted = true;

        const loadImage = async () => {
            if (!id) {
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                setError(false);
                const result = await fetcher(id, type);
                
                if (mounted) {
                    if (typeof result === 'string' && result) {
                        setImageUrl(result);
                    } else if (Array.isArray(result) && result.length > 0) {
                        setImageUrl(result[0]);
                    } else {
                        setError(true);
                    }
                }
            } catch (err) {
                if (mounted) setError(true);
            } finally {
                if (mounted) setLoading(false);
            }
        };

        loadImage();

        return () => {
            mounted = false;
        };
    }, [id, type, fetcher, src]);

    if (loading) {
        return (
            <div className={`flex items-center justify-center bg-zinc-50 border border-zinc-100 rounded animate-pulse ${placeholderClassName}`}>
                <Loader2 className="w-4 h-4 text-zinc-300 animate-spin" />
            </div>
        );
    }

    if (error || !imageUrl) {
        return (
            <div className={`flex items-center justify-center bg-zinc-50 border border-zinc-200 rounded text-zinc-300 ${placeholderClassName}`}>
                {icon || <Camera className="w-6 h-6" />}
            </div>
        );
    }

    return (
        <img
            src={imageUrl}
            alt={alt}
            className={className}
            loading="lazy"
            decoding="async"
        />
    );
};
