import React from 'react';
import { X, Map as MapIcon } from 'lucide-react';

interface MapModalProps {
    isOpen: boolean;
    onClose: () => void;
}

// Using a reliable fantasy map image
const MAP_URL = "https://images.unsplash.com/photo-1524661135-423995f22d0b?q=80&w=2674&auto=format&fit=crop";

const MapModal: React.FC<MapModalProps> = ({ isOpen, onClose }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative bg-[#1a1a1a] border-2 border-[#ffd700]/30 rounded-lg shadow-2xl max-w-5xl w-full max-h-[90vh] flex flex-col overflow-hidden">

                {/* Header */}
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/40">
                    <h2 className="text-[#ffd700] font-fantasy text-2xl flex items-center gap-2">
                        <MapIcon size={24} /> Mapa do Mundo
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray-400 hover:text-white hover:bg-white/10 p-2 rounded-full transition-colors"
                    >
                        <X size={24} />
                    </button>
                </div>

                {/* Map Content */}
                <div className="flex-1 overflow-auto bg-[#1e1e1e] relative group">
                    <img
                        src={MAP_URL}
                        alt="World Map"
                        className="w-full h-auto min-w-[1000px] object-cover"
                    />

                    {/* Overlay hint */}
                    <div className="absolute bottom-4 right-4 bg-black/70 text-gray-300 text-xs px-3 py-1 rounded backdrop-blur-md border border-white/10 pointer-events-none">
                        Aerdor - The Known World
                    </div>
                </div>

                {/* Footer */}
                <div className="p-3 border-t border-white/10 bg-black/40 text-center text-xs text-gray-500">
                    Use o scroll para navegar. (Zoom em breve)
                </div>
            </div>
        </div>
    );
};

export default MapModal;
