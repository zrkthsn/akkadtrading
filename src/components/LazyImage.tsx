import React, { useState, useEffect, useRef, useCallback } from 'react';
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
    const [imageUrl, setImageUrl] = useState<string | null>(src || null);
    const [loading, setLoading] = useState(!src);
    const [error, setError] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const hasFetched = useRef(false);

    // Stable fetcher ref to avoid re-triggering effects
    const fetcherRef = useRef(fetcher);
    fetcherRef.current = fetcher;

    // IntersectionObserver: triggers fetch when visible
    useEffect(() => {
        // Skip if we already have a src or already fetched
        if (src || hasFetched.current) return;

        const node = containerRef.current;
        if (!node) return;

        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    hasFetched.current = true;

                    // Start fetching
                    if (!id) {
                        setLoading(false);
                        return;
                    }

                    setLoading(true);
                    setError(false);

                    fetcherRef.current(id, type)
                        .then((result) => {
                            if (typeof result === 'string' && result) {
                                setImageUrl(result);
                            } else if (Array.isArray(result) && result.length > 0) {
                                setImageUrl(result[0]);
                            } else {
                                setError(true);
                            }
                        })
                        .catch(() => {
                            setError(true);
                        })
                        .finally(() => {
                            setLoading(false);
                        });
                }
            },
            { rootMargin: '300px' }
        );

        observer.observe(node);
        return () => observer.disconnect();
    }, [id, type, src]);

    // If src changes externally (e.g. parent loads it), update
    useEffect(() => {
        if (src) {
            setImageUrl(src);
            setLoading(false);
            setError(false);
        }
    }, [src]);

    // Single persistent wrapper so IntersectionObserver always has a target
    return (
        <div ref={containerRef} className="w-full h-full">
            {loading && (
                <div className={`w-full h-full flex items-center justify-center bg-gray-50 animate-pulse ${placeholderClassName}`}>
                    <Loader2 className="w-5 h-5 text-gray-300 animate-spin" />
                </div>
            )}

            {!loading && (error || !imageUrl) && (
                <div className={`w-full h-full flex items-center justify-center bg-gray-50 text-gray-300 ${placeholderClassName}`}>
                    {icon || <Camera className="w-6 h-6" />}
                </div>
            )}

            {!loading && imageUrl && !error && (
                <img
                    src={imageUrl}
                    alt={alt}
                    className={className}
                    loading="lazy"
                    decoding="async"
                />
            )}
        </div>
    );
};
