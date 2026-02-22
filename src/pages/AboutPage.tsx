

const AboutPage: React.FC = () => {

  return (
    <div className="bg-white text-gray-900 min-h-screen pt-20">
      {/* Hero Section */}
      <section className="py-32 px-6 text-center relative overflow-hidden bg-white geometric-bg">
        <div className="relative max-w-6xl mx-auto">
          <div className="animate-slide-up">
            <h1 className="font-display text-5xl md:text-6xl lg:text-7xl font-bold mb-8 leading-tight text-gray-900">
              Passion Meets
              <br />
              Precision
            </h1>
          </div>
          <div className="animate-slide-up delay-300">
            <p className="text-xl md:text-2xl text-gray-600 max-w-4xl mx-auto leading-relaxed">
              Where engineering excellence meets the thrill of the ride. We don't just sell automotive –
              we curate experiences that transform ordinary journeys into extraordinary adventures.
            </p>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="w-full h-px bg-gray-200"></div>

      {/* Story Section */}
      <section className="py-32 px-6 text-gray-900 bg-gray-50 geometric-bg border-y border-gray-100">
        <div className="max-w-7xl mx-auto">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div className="space-y-8 animate-slide-left">
              <div>
                <h2 className="font-display text-4xl md:text-5xl font-bold mb-6 text-gray-900">
                  Our Journey
                </h2>
                <div className="space-y-6 text-lg text-gray-600 leading-relaxed">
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
                <div className="border border-gray-200 bg-white p-6 text-center group hover:shadow-md hover:border-brand-orange transition-all duration-300 rounded-sm">
                  <div className="text-3xl font-bold mb-2 group-hover:scale-110 transition-transform text-gray-900">500+</div>
                  <div className="text-gray-500 font-semibold uppercase tracking-widest text-xs">Vehicles Imported</div>
                </div>
                <div className="border border-gray-200 bg-white p-6 text-center group hover:shadow-md hover:border-brand-orange transition-all duration-300 rounded-sm">
                  <div className="text-3xl font-bold mb-2 group-hover:scale-110 transition-transform text-gray-900">15+</div>
                  <div className="text-gray-500 font-semibold uppercase tracking-widest text-xs">Years Experience</div>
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
                  className="w-full portrait-video object-cover rounded-sm shadow-xl"
                  src="/videos/blackpantherabout.mp4"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section Separator */}
      <div className="w-full h-px bg-gray-200"></div>

      {/* Call to Action */}
      <section className="py-32 px-6 bg-white relative overflow-hidden geometric-bg">
        <div className="relative max-w-4xl mx-auto text-center">
          <h2 className="font-display text-4xl md:text-5xl lg:text-6xl font-bold mb-8 text-gray-900">
            Ready to Join Our Family?
          </h2>
          <p className="text-xl md:text-2xl mb-12 text-gray-600 leading-relaxed">
            Experience the difference that passion and expertise make
          </p>

          <div className="flex flex-col sm:flex-row gap-6 justify-center">
            <button className="btn-primary shadow-lg">
              Visit Our Showroom
            </button>
            <button
              onClick={() => {
                const message = "Hi! I'd like to learn more about your automotive collection.";
                const encodedMessage = encodeURIComponent(message);
                const whatsappUrl = `https://wa.me/96170994538?text=${encodedMessage}`;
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