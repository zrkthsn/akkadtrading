import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { accessoryService, type Accessory } from '../lib/supabase';
import { getImageUrl, handleImageError } from '../lib/imageUtils';
import SEO from '../components/SEO';
import { openWhatsApp, getProductInquiryMessage } from '../lib/whatsapp';


const AccessoryDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
    const [accessory, setAccessory] = React.useState<Accessory | null>(null);
    const [images, setImages] = React.useState<{primary: string, sub: string[]}>({primary: '', sub: []});
    const [loading, setLoading] = React.useState(true);
    const [imagesLoading, setImagesLoading] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    // const [isModalOpen, setIsModalOpen] = React.useState(false);


    React.useEffect(() => {
        const loadAccessory = async () => {
            if (!id) {
                setError('No accessory ID provided');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const data = await accessoryService.getById(id);

                if (!data) {
                    setError('Accessory not found');
                } else {
                    setAccessory(data);
                }
            } catch (error) {
                console.error('Error loading accessory details:', error);
                setError('Failed to load accessory details');
            } finally {
                setLoading(false);
            }
        };

        loadAccessory();
    }, [id]);

    // Separate effect for images to prevent timeout blocking
    React.useEffect(() => {
        const loadImages = async () => {
            if (!id || !accessory) return;
            
            setImagesLoading(true);
            try {
                const [primary, sub] = await Promise.all([
                    accessoryService.fetchImage(id, 'primary'),
                    accessoryService.fetchImage(id, 'sub')
                ]);
                
                setImages({
                    primary: primary as string,
                    sub: sub as string[]
                });
            } catch (err) {
                console.error('Error loading accessory images:', err);
            } finally {
                setImagesLoading(false);
            }
        };

        if (accessory) {
            loadImages();
        }
    }, [id, accessory]);

    const allImages = images.primary ? [images.primary, ...images.sub] : [];

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    };

    const handleInquiry = () => {
        if (!accessory) return;
        const message = getProductInquiryMessage(accessory.name, accessory.brand, window.location.href);
        openWhatsApp(message);
    };


    if (loading) {
        return (
            <div className="bg-white text-gray-900 min-h-screen pt-20">
                <div className="max-w-7xl mx-auto px-6 py-20 text-center">
                    <div className="animate-spin border-4 border-gray-300 border-t-brand-orange h-12 w-12 mx-auto mb-4 rounded-full"></div>
                    <p className="text-xl text-gray-600">Loading accessory details...</p>
                </div>
            </div>
        );
    }

    if (error || !accessory) {
        return (
            <div className="bg-white text-gray-900 min-h-screen pt-20 flex items-center justify-center">
                <div className="max-w-4xl mx-auto px-6 py-20 text-center text-gray-900">
                    <div className="border border-gray-200 bg-white p-12 shadow-sm rounded-sm">
                        <h1 className="text-4xl font-bold mb-6">Not Found</h1>
                        <p className="text-gray-600 mb-8 text-lg">{error || 'Accessory could not be found.'}</p>
                        <Link to="/accessories" className="btn-primary inline-flex items-center gap-3">
                            <ArrowLeft className="h-5 w-5" />
                            Back to Accessories
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const productData = accessory ? {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": `${accessory.name} (${accessory.brand})`,
        "image": images.primary ? [images.primary, ...images.sub].map(img => getImageUrl(img)) : [],
        "description": accessory.description,
        "brand": {
            "@type": "Brand",
            "name": accessory.brand
        },
        "offers": {
            "@type": "Offer",
            "url": window.location.href,
            "priceCurrency": "USD",
            "price": accessory.price || undefined,
            "itemCondition": "https://schema.org/NewCondition",
            "availability": (accessory.stock_quantity ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
        },
        "additionalProperty": []
    } : null;

    return (
        <div className="bg-white text-gray-900 min-h-screen pt-20">
            {productData && (
                <script
                    type="application/ld+json"
                    dangerouslySetInnerHTML={{ __html: JSON.stringify(productData) }}
                />
            )}
            <SEO
                title={`${accessory.name} (${accessory.brand})`}
                description={accessory.description ?? undefined}
                image={getImageUrl(images.primary || '')}
                url={`/accessory/${accessory.id}`}
                type="article"
            />

            <section className="py-8 md:py-12 px-6 bg-white geometric-bg flex-grow">
                <div className="max-w-7xl mx-auto">
                    <Link to="/accessories" className="inline-flex items-center gap-2 text-gray-500 hover:text-brand-orange font-semibold transition-colors mb-4 md:mb-8 group text-[10px] md:text-sm">
                        <ArrowLeft className="h-3 w-3 md:h-4 md:w-4 group-hover:-translate-x-1 transition-transform" />
                        <span>Back to Accessories</span>
                    </Link>

                    <div className="grid lg:grid-cols-2 gap-16 items-start">
                        <div className="space-y-6 animate-slide-left">
                            <div className="relative border border-gray-200 bg-gray-50 overflow-hidden group cursor-pointer rounded-sm" onClick={() => setIsFullscreen(true)}>
                                {imagesLoading && !allImages.length ? (
                                    <div className="w-full h-64 md:h-[500px] flex items-center justify-center bg-gray-50 animate-pulse">
                                        <div className="animate-spin border-2 border-gray-300 border-t-brand-orange h-8 w-8 rounded-full"></div>
                                    </div>
                                ) : (
                                    <img
                                        src={getImageUrl(allImages[currentImageIndex])}
                                        alt={accessory.name}
                                        onError={handleImageError}
                                        className="w-full h-64 md:h-[500px] object-contain transition-all duration-500 p-4"
                                    />
                                )}

                                {allImages.length > 1 && (
                                    <>
                                        <button onClick={(e) => { e.stopPropagation(); prevImage(); }} className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white text-brand-orange shadow-md p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-sm hover:scale-110">
                                            <ChevronLeft className="h-6 w-6" />
                                        </button>
                                        <button onClick={(e) => { e.stopPropagation(); nextImage(); }} className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white text-brand-orange shadow-md p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-sm hover:scale-110">
                                            <ChevronRight className="h-6 w-6" />
                                        </button>
                                    </>
                                )}

                                <button onClick={(e) => { e.stopPropagation(); setIsFullscreen(true); }} className="absolute top-4 right-4 bg-white text-brand-orange shadow-md p-3 opacity-0 group-hover:opacity-100 transition-all duration-300 rounded-sm hover:scale-110">
                                    <Maximize2 className="h-5 w-5" />
                                </button>

                                <div className="absolute bottom-4 right-4 bg-white/90 backdrop-blur text-gray-900 shadow-sm px-4 py-2 text-sm font-semibold rounded-sm opacity-0 group-hover:opacity-100 transition-opacity">
                                    {currentImageIndex + 1} / {allImages.length}
                                </div>
                            </div>

                            {allImages.length > 1 && (
                                <div className="grid grid-cols-5 gap-4">
                                    {allImages.map((image, index) => (
                                        <button key={index} onClick={() => setCurrentImageIndex(index)} className={`relative overflow-hidden transition-all duration-300 rounded-sm bg-gray-50 flex items-center justify-center ${currentImageIndex === index ? 'border-2 border-brand-orange shadow-sm scale-105' : 'border border-gray-200 hover:scale-105 opacity-70 hover:opacity-100'}`}>
                                            <img src={getImageUrl(image)} alt="" onError={handleImageError} className="w-full h-20 object-contain p-1" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-6 md:space-y-8 animate-slide-right">
                            <div>
                                <h1 className="text-xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4 text-gray-900 leading-tight">{accessory.name}</h1>
                                <div className="flex items-center gap-2 md:gap-3 text-gray-500 mb-4 md:mb-6 text-xs md:text-base">
                                    <span className="bg-brand-orange/10 text-brand-orange px-1.5 py-0.5 md:px-2 md:py-1 uppercase tracking-wider text-[10px] md:text-xs font-bold rounded-sm border border-brand-orange/20">{accessory.brand}</span>
                                    <span>•</span>
                                    <span className="font-semibold text-xs md:text-base">{accessory.category}</span>
                                </div>
                                <p className="text-gray-600 text-sm md:text-lg leading-relaxed">{accessory.description}</p>
                                {accessory.show_price && accessory.price > 0 && (
                                    <div className="mt-3 md:mt-4">
                                        <div className="text-2xl md:text-3xl font-black italic text-brand-orange">
                                            ${accessory.price.toLocaleString()}
                                        </div>
                                    </div>
                                )}

                            </div>

                            <div className="pt-6 md:pt-8 border-t border-gray-200">
                                <button onClick={handleInquiry} className="btn-primary shadow-lg rounded-sm w-full py-4 md:py-5 text-lg md:text-xl hover:scale-105 transition-all duration-300">
                                    💬 WhatsApp for Inquiry
                                </button>
                            </div>

                        </div>
                    </div>
                </div>
            </section>

            {/* Fullscreen Modal */}
            {isFullscreen && (
                <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex items-center justify-center group" onClick={() => setIsFullscreen(false)}>
                    <button className="absolute top-6 right-6 text-white p-4 hover:scale-110 transition-all opacity-0 group-hover:opacity-100 z-50">
                        <X className="h-8 w-8" />
                    </button>
                    <img src={getImageUrl(allImages[currentImageIndex])} alt="" className="max-h-[85vh] max-w-[90vw] object-contain" onClick={(e) => e.stopPropagation()} />
                </div>
            )}
            {/* Lead Capture Modal removed in favor of direct WhatsApp redirection */}
        </div>

    );
};

export default AccessoryDetailsPage;
