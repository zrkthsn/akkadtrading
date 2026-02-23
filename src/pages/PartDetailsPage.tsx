import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { partService, type Part } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import SEO from '../components/SEO';
import LeadCaptureModal from '../components/LeadCaptureModal';


const PartDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
    const [part, setPart] = React.useState<Part | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    const [isModalOpen, setIsModalOpen] = React.useState(false);


    React.useEffect(() => {
        const loadPart = async () => {
            if (!id) {
                setError('No part ID provided');
                setLoading(false);
                return;
            }

            try {
                setLoading(true);
                const data = await partService.getById(id);

                if (!data) {
                    setError('Part not found');
                } else {
                    setPart(data);
                }
            } catch (error) {
                console.error('Error loading part details:', error);
                setError('Failed to load part details');
            } finally {
                setLoading(false);
            }
        };

        loadPart();
    }, [id]);

    const allImages = part ? [part.primary_image, ...(part.sub_images || [])] : [];

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    };

    const handleInquiry = () => {
        if (!part) return;
        setIsModalOpen(true);
    };


    if (loading) {
        return (
            <div className="bg-white text-gray-900 min-h-screen pt-20">
                <div className="max-w-7xl mx-auto px-6 py-20 text-center">
                    <div className="animate-spin border-4 border-gray-300 border-t-brand-orange h-12 w-12 mx-auto mb-4 rounded-full"></div>
                    <p className="text-xl text-gray-600">Loading part details...</p>
                </div>
            </div>
        );
    }

    if (error || !part) {
        return (
            <div className="bg-white text-gray-900 min-h-screen pt-20 flex items-center justify-center">
                <div className="max-w-4xl mx-auto px-6 py-20 text-center text-gray-900">
                    <div className="border border-gray-200 bg-white p-12 shadow-sm rounded-sm">
                        <h1 className="text-4xl font-bold mb-6">Not Found</h1>
                        <p className="text-gray-600 mb-8 text-lg">{error || 'Part could not be found.'}</p>
                        <Link to="/parts" className="btn-primary inline-flex items-center gap-3">
                            <ArrowLeft className="h-5 w-5" />
                            Back to Parts
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    const productData = part ? {
        "@context": "https://schema.org/",
        "@type": "Product",
        "name": `${part.name} (${part.brand})`,
        "image": [part.primary_image, ...(part.sub_images || [])].map(img => getImageUrl(img)),
        "description": part.description,
        "brand": {
            "@type": "Brand",
            "name": part.brand
        },
        "offers": {
            "@type": "Offer",
            "url": window.location.href,
            "priceCurrency": "USD",
            "price": part.price || undefined,
            "itemCondition": "https://schema.org/NewCondition",
            "availability": part.in_stock ? "https://schema.org/InStock" : "https://schema.org/OutOfStock"
        },
        "additionalProperty": [
            ...(part.part_number ? [{
                "@type": "PropertyValue",
                "name": "Part Number",
                "value": part.part_number
            }] : []),
            ...Object.entries(part.specifications || {}).map(([key, value]) => ({
                "@type": "PropertyValue",
                "name": key,
                "value": value
            }))
        ]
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
                title={`${part.name} (${part.brand})`}
                description={part.description}
                image={getImageUrl(part.primary_image)}
                url={`/part/${part.id}`}
                type="article"
            />

            <section className="py-12 px-6 bg-white geometric-bg flex-grow">
                <div className="max-w-7xl mx-auto">
                    <Link to="/parts" className="inline-flex items-center gap-2 text-gray-500 hover:text-brand-orange font-semibold transition-colors mb-6 md:mb-8 group text-sm">
                        <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
                        <span>Back to Parts</span>
                    </Link>

                    <div className="grid lg:grid-cols-2 gap-16 items-start">
                        <div className="space-y-6 animate-slide-left">
                            <div className="relative border border-gray-200 bg-gray-50 overflow-hidden group cursor-pointer rounded-sm" onClick={() => setIsFullscreen(true)}>
                                <img
                                    src={getImageUrl(allImages[currentImageIndex])}
                                    alt={part.name}
                                    className="w-full h-64 md:h-[500px] object-contain transition-all duration-500 p-4"
                                />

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
                                            <img src={getImageUrl(image)} alt="" className="w-full h-20 object-contain p-1" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-8 animate-slide-right">
                            <div>
                                <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4 text-gray-900 leading-tight">{part.name}</h1>
                                <div className="flex items-center gap-3 text-gray-500 mb-6 text-sm md:text-base">
                                    <span className="bg-brand-orange/10 text-brand-orange px-2 py-1 uppercase tracking-wider text-xs font-bold rounded-sm border border-brand-orange/20">{part.brand}</span>
                                    <span>•</span>
                                    <span className="font-semibold">{part.category}</span>
                                </div>

                                {part.part_number && (
                                    <div className="mb-4 text-gray-500 font-mono text-sm bg-gray-50 p-2 rounded-sm inline-block border border-gray-200">Part Number: {part.part_number}</div>
                                )}

                                <p className="text-gray-600 text-lg leading-relaxed">{part.description}</p>

                                {part.price && (
                                    <div className="mt-8 text-3xl font-bold text-gray-900">${part.price.toFixed(2)}</div>
                                )}

                                {!part.in_stock && (
                                    <div className="mt-4 text-red-600 font-bold border border-red-200 bg-red-50 inline-block px-4 py-1 uppercase rounded-sm text-sm">Out of Stock</div>
                                )}
                            </div>

                            <div className="pt-8 border-t border-gray-200">
                                <button onClick={handleInquiry} className="btn-primary shadow-lg rounded-sm w-full py-5 text-xl hover:scale-105 transition-all duration-300">
                                    Check Availability
                                </button>
                            </div>

                            <div className="grid gap-8 mt-8">
                                {part.compatible_models && part.compatible_models.length > 0 && (
                                    <div className="border border-gray-200 bg-gray-50 p-6 md:p-8 rounded-sm">
                                        <h2 className="text-xl font-bold mb-6 text-gray-900">Compatible Models</h2>
                                        <div className="flex flex-wrap gap-2">
                                            {part.compatible_models.map((model, i) => (
                                                <span key={i} className="bg-white px-3 py-1 text-sm border border-gray-200 text-gray-700 rounded-sm shadow-sm">{model}</span>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {part.specifications && Object.keys(part.specifications).length > 0 && (
                                    <div className="border border-gray-200 bg-gray-50 p-6 md:p-8 rounded-sm">
                                        <h2 className="text-xl font-bold mb-6 text-gray-900">Specifications</h2>
                                        <div className="space-y-3">
                                            {Object.entries(part.specifications).map(([key, value]) => (
                                                <div key={key} className="flex justify-between border-b border-gray-200 py-3 last:border-b-0">
                                                    <span className="text-gray-600 font-medium">{key}</span>
                                                    <span className="font-semibold text-gray-900">{value}</span>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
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
            {/* Lead Capture Modal */}
            <LeadCaptureModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                productName={part.name}
                productId={part.id}
                productType="part"
                whatsappMessage={`Hi! I'm interested in the ${part.name} by ${part.brand}${part.part_number ? ` (Part #: ${part.part_number})` : ''}. Could you please provide me with more details, including pricing and availability?\n\nYou can view it here: ${window.location.href}`}
            />
        </div>

    );
};

export default PartDetailsPage;
