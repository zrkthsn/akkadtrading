import React, { useState } from 'react';
import { X, Send, MessageCircle } from 'lucide-react';

interface WhatsAppWidgetProps {
  phoneNumber?: string;
}

const WhatsAppWidget: React.FC<WhatsAppWidgetProps> = ({ 
  phoneNumber = "+96103052854"
}) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleOpenWhatsApp = () => {
    const message = "Hi! I'm interested in your automotive.";
    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank');
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 pointer-events-none [&>*]:pointer-events-auto">
      {/* Chat Window */}
      {isOpen && (
        <div className="absolute bottom-20 right-0 w-80 bg-white text-black border-2 border-black shadow-2xl mb-4 animate-slide-up">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b-2 border-black">
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-black text-white flex items-center justify-center">
                <img 
                  src="/videos/inveltared.png" 
                  alt="invelta" 
                  className="w-8 h-8 object-contain"
                />
              </div>
              <div>
                <h3 className="text-black font-bold">INVELTA SITES</h3>
                <p className="text-gray-600 text-sm flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 animate-pulse"></div>
                  Online now
                </p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="text-gray-600 hover:text-black transition-colors p-2 hover:bg-gray-100"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Chat Content */}
          <div className="p-6 space-y-4">
            {/* Bot Message */}
            <div className="flex items-start space-x-3">
              <div className="w-8 h-8 bg-black text-white flex items-center justify-center flex-shrink-0">
                <MessageCircle className="h-4 w-4" />
              </div>
              <div className="bg-gray-100 p-4 max-w-xs">
                <p className="text-sm mb-2">
                  👋 Welcome to Invelta!
                </p>
                <p className="text-sm text-gray-600">
                  Premium automotive import/export dealer. Ready to find your perfect ride?
                </p>
              </div>
            </div>

            {/* WhatsApp CTA */}
            <div className="flex justify-end">
              <button
                onClick={handleOpenWhatsApp}
                className="btn-primary flex items-center gap-2 text-sm hover:scale-105 transition-all duration-300"
              >
                <Send className="h-4 w-4" />
                <span>Continue on WhatsApp</span>
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="p-4 border-t-2 border-black text-center">
            <p className="text-gray-500 text-xs">
              Click above to chat with our team
            </p>
          </div>
        </div>
      )}

      {/* WhatsApp Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="group relative w-16 h-16 bg-transparent shadow-2xl transition-all duration-300 transform hover:scale-110 flex items-center justify-center"
      >
        {/* invelta Logo */}
        <img 
          src="/videos/inveltared.png" 
          alt="invelta" 
          className="w-16 h-16 object-contain"
        />
        
        {/* Notification badge */}
        <div className="absolute -top-1 -right-1 bg-red-500 text-white text-xs h-5 w-5 flex items-center justify-center font-bold animate-pulse">
          1
        </div>
      </button>
    </div>
  );
};

export default WhatsAppWidget;