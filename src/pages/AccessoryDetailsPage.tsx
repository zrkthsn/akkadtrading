import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ChevronLeft, ChevronRight, X, Maximize2 } from 'lucide-react';
import { accessoryService, type Accessory } from '../lib/supabase';
import { getImageUrl } from '../lib/imageUtils';
import SEO from '../components/SEO';
import LeadCaptureModal from '../components/LeadCaptureModal';


const AccessoryDetailsPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const [currentImageIndex, setCurrentImageIndex] = React.useState(0);
    const [accessory, setAccessory] = React.useState<Accessory | null>(null);
    const [loading, setLoading] = React.useState(true);
    const [error, setError] = React.useState<string | null>(null);
    const [isFullscreen, setIsFullscreen] = React.useState(false);
    const [isModalOpen, setIsModalOpen] = React.useState(false);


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

    const allImages = accessory ? [accessory.primary_image, ...(accessory.sub_images || [])] : [];

    const nextImage = () => {
        setCurrentImageIndex((prev) => (prev + 1) % allImages.length);
    };

    const prevImage = () => {
        setCurrentImageIndex((prev) => (prev - 1 + allImages.length) % allImages.length);
    };

    const handleInquiry = () => {
        if (!accessory) return;
        setIsModalOpen(true);
    };


    if (loading) {
        return (
            <div className="bg-black text-white min-h-screen pt-20">
                <div className="max-w-7xl mx-auto px-6 py-20 text-center">
                    <div className="animate-spin border-4 border-white border-t-transparent h-12 w-12 mx-auto mb-4"></div>
                    <p className="text-xl text-gray-300">Loading accessory details...</p>
                </div>
            </div>
        );
    }

    if (error || !accessory) {
        return (
            <div className="bg-black text-white min-h-screen pt-20">
                <div className="max-w-4xl mx-auto px-6 py-20 text-center text-white">
                    <div className="border-2 border-white p-12">
                        <h1 className="text-4xl font-bold mb-6">Not Found</h1>
                        <p className="text-gray-400 mb-8 text-lg">{error || 'Accessory could not be found.'}</p>
                        <Link to="/accessories" className="btn-primary inline-flex items-center gap-3">
                            <ArrowLeft className="h-5 w-5" />
                            Back to Accessories
                        </Link>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-black text-white min-h-screen pt-20">
            <SEO
                title={`${accessory.name} (${accessory.brand})`}
                description={accessory.description}
                image={getImageUrl(accessory.primary_image)}
                url={`/accessory/${accessory.id}`}
                type="article"
            />

            <section className="py-12 px-6">
                <div className="max-w-7xl mx-auto">
                    <Link to="/accessories" className="inline-flex items-center gap-3 text-gray-400 hover:text-white transition-colors mb-8 group">
                        <ArrowLeft className="h-5 w-5 group-hover:-translate-x-1 transition-transform" />
                        <span>Back to Accessories</span>
                    </Link>

                    <div className="grid lg:grid-cols-2 gap-16">
                        <div className="space-y-6">
                            <div className="relative border-2 border-white overflow-hidden group cursor-pointer" onClick={() => setIsFullscreen(true)}>
                                <img
                                    src={getImageUrl(allImages[currentImageIndex])}
                                    alt={accessory.name}
                                    className="w-full h-64 md:h-[500px] object-contain transition-all duration-500"
                                />

                                {allImages.length > 1 && (
                                    <>
                                        <button onClick={(e) => { e.stopPropagation(); prevImage(); }} className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white text-black p-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            <ChevronLeft className="h-6 w-6" />
                                        </button>
                                        <button onClick={(e) => { e.stopPropagation(); nextImage(); }} className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white text-black p-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            <ChevronRight className="h-6 w-6" />
                                        </button>
                                    </>
                                )}

                                <button onClick={(e) => { e.stopPropagation(); setIsFullscreen(true); }} className="absolute top-4 right-4 bg-white text-black p-3 opacity-0 group-hover:opacity-100 transition-all duration-300">
                                    <Maximize2 className="h-5 w-5" />
                                </button>
                            </div>

                            {allImages.length > 1 && (
                                <div className="grid grid-cols-5 gap-4">
                                    {allImages.map((image, index) => (
                                        <button key={index} onClick={() => setCurrentImageIndex(index)} className={`border-2 transition-all ${currentImageIndex === index ? 'border-white' : 'border-white/30 opacity-50'}`}>
                                            <img src={getImageUrl(image)} alt="" className="w-full h-20 object-cover" />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="space-y-8">
                            <div>
                                <h1 className="text-4xl font-bold mb-4">{accessory.name}</h1>
                                <div className="flex items-center gap-4 text-gray-400 mb-6 font-semibold">
                                    <span className="text-white bg-gray-800 px-3 py-1">{accessory.brand}</span>
                                    <span>•</span>
                                    <span>{accessory.category}</span>
                                </div>
                                <p className="text-gray-300 text-lg leading-relaxed">{accessory.description}</p>

                                {accessory.price && (
                                    <div className="mt-6 text-3xl font-bold text-white">${accessory.price.toFixed(2)}</div>
                                )}
                            </div>

                            <div className="pt-6 border-t border-white/10">
                                <button onClick={handleInquiry} className="btn-primary w-full py-4 text-lg font-bold hover:scale-105 transition-all duration-300">
                                    💬 WhatsApp for Inquiry
                                </button>
                            </div>

                            {accessory.specifications && Object.keys(accessory.specifications).length > 0 && (
                                <div className="border-2 border-white p-6">
                                    <h2 className="text-xl font-bold mb-4">Specifications</h2>
                                    <div className="space-y-2">
                                        {Object.entries(accessory.specifications).map(([key, value]) => (
                                            <div key={key} className="flex justify-between border-b border-white/10 py-2">
                                                <span className="text-gray-400">{key}</span>
                                                <span className="font-semibold">{value}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            {/* Fullscreen Modal */}
            {isFullscreen && (
                <div className="fixed inset-0 z-50 bg-black flex items-center justify-center" onClick={() => setIsFullscreen(false)}>
                    <button className="absolute top-6 right-6 text-white bg-white/10 p-4 hover:bg-white/20 transition-all">
                        <X className="h-8 w-8" />
                    </button>
                    <img src={getImageUrl(allImages[currentImageIndex])} alt="" className="max-h-[85vh] max-w-[90vw] object-contain" onClick={(e) => e.stopPropagation()} />
                </div>
            )}
            {/* Lead Capture Modal */}
            <LeadCaptureModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                productName={accessory.name}
                productId={accessory.id}
                productType="accessory"
                whatsappMessage={`Hi! I'm interested in the ${accessory.name} by ${accessory.brand}. Could you please provide me with more details, including pricing and availability?\n\nYou can view it here: ${window.location.href}`}
            />
        </div>

    );
};

export default AccessoryDetailsPage;
