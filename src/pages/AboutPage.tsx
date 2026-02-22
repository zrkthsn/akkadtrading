import React from 'react';
import { Award, Users, Wrench, Target, Star, Heart } from 'lucide-react';

const AboutPage: React.FC = () => {
  const values = [
    {
      icon: Award,
      title: 'Excellence',
      description: 'We pursue perfection in every automotive we import and every service we provide'
    },
    {
      icon: Heart,
      title: 'Passion',
      description: 'Our love for automotive drives everything we do, from selection to service'
    },
    {
      icon: Users,
      title: 'Community',
      description: 'Building lasting relationships with drivers who share our passion for the road'
    },
    {
      icon: Target,
      title: 'Precision',
      description: 'Meticulous attention to detail in every aspect of our business'
    }
  ];

  const team = [
    {
      name: 'saibaa',
      role: 'Founder & CEO',
      description: 'Visionary leader with 15+ years in automotive import/export',
      image: 'https://images.pexels.com/photos/2379004/pexels-photo-2379004.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'saibaa',
      role: 'Head of Operations',
      description: 'Expert in international logistics and quality assurance',
      image: 'https://images.pexels.com/photos/3785079/pexels-photo-3785079.jpeg?auto=compress&cs=tinysrgb&w=400'
    },
    {
      name: 'saibaa',
      role: 'Technical Director',
      description: 'Master mechanic specializing in premium automotive maintenance',
      image: 'https://images.pexels.com/photos/2379005/pexels-photo-2379005.jpeg?auto=compress&cs=tinysrgb&w=400'
    }
  ];

  return (
    <div className="bg-black text-white min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-32 px-6 text-center relative overflow-hidden">
        <div className="relative max-w-6xl mx-auto">
          <div className="animate-slide-up">
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight">
              Passion Meets
              <br />
              Precision
            </h1>
          </div>
          <div className="animate-slide-up delay-300">
            <p className="text-xl md:text-2xl text-gray-300 max-w-4xl mx-auto leading-relaxed">
              Where engineering excellence meets the thrill of the ride. We don't just sell automotive –
              we curate experiences that transform ordinary journeys into extraordinary adventures.
            </p>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="py-8 bg-black">
        <div className="w-full h-px bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent w-1/3 animate-slide-line"></div>
        </div>
      </div>

      {/* Story Section */}
      <section className="py-32 px-6 text-white bg-black">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 animate-slide-left">
              <div>
                <h2 className="font-display text-4xl md:text-5xl font-bold mb-6">
                  Our Journey
                </h2>
                <div className="space-y-6 text-lg text-gray-300 leading-relaxed">
                  <p>
                    Founded in 2008, we emerged from a passion for exceptional automotive
                    and a vision to connect Lebanese drivers with the world's premium brands.
                  </p>
                  <p>
                    What started as a small operation has grown into Lebanon's most respected
                    automotive dealership, known for our commitment to quality, authenticity, and service excellence.
                  </p>
                  <p>
                    Today, we're proud to have helped over 1,000 drivers find their perfect machine,
                    building a community of enthusiasts who share our love for the open road.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="border-2 border-white p-6 text-center group hover:bg-black transition-all duration-300">
                  <div className="text-3xl font-bold mb-2 group-hover:scale-110 transition-transform">500+</div>
                  <div className="text-gray-300">Vehicles Imported</div>
                </div>
                <div className="border-2 border-white p-6 text-center group hover:bg-black transition-all duration-300">
                  <div className="text-3xl font-bold mb-2 group-hover:scale-110 transition-transform">15+</div>
                  <div className="text-gray-300">Years Experience</div>
                </div>
              </div>
            </div>

            <div className="animate-slide-right">
              <div className="flex justify-center lg:justify-start lg:ml-32">
                <video
                  autoPlay
                  muted
                  loop
                  playsInline
                  className="w-full portrait-video object-cover"
                  src="videos/SIPERCARBIKE.mp4"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="py-8 bg-black">
        <div className="w-full h-px bg-white relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-50 animate-pulse"></div>
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent w-1/3 animate-slide-line"></div>
        </div>
      </div>

      {/* Call to Action */}
      <section className="py-32 px-6 bg-black relative overflow-hidden">
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-8 text-white">
            Ready to Join Our Family?
          </h2>
          <p className="text-xl md:text-2xl mb-12 text-gray-300 leading-relaxed">
            Experience the difference that passion and expertise make
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="bg-white text-black font-bold px-10 py-4 text-lg hover:bg-black hover:text-white border-2 border-white hover:scale-105 transition-all duration-300">
              Visit Our Showroom
            </button>
            <button
              onClick={() => {
                const message = "Hi! I'd like to learn more about your automotive collection.";
                const encodedMessage = encodeURIComponent(message);
                const whatsappUrl = `https://wa.me/96103052854?text=${encodedMessage}`;
                window.open(whatsappUrl, '_blank');
              }}
              className="btn-secondary hover:scale-105 transition-all duration-300"
            >
              Get In Touch
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};

export default AboutPage;