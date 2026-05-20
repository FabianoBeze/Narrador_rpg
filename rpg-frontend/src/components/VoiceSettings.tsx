import React, { useState, useEffect } from 'react';
import { X, Play, Check, Mic } from 'lucide-react';

interface VoiceSettingsProps {
    isOpen: boolean;
    onClose: () => void;
    onSelectVoice: (voice: SpeechSynthesisVoice) => void;
    currentVoice: SpeechSynthesisVoice | null;
}

const VoiceSettings: React.FC<VoiceSettingsProps> = ({ isOpen, onClose, onSelectVoice, currentVoice }) => {
    const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
    const [previewText, setPreviewText] = useState("Olá, aventureiro. O destino nos aguarda.");

    useEffect(() => {
        const loadVoices = () => {
            const available = window.speechSynthesis.getVoices();
            // Filter for Portuguese and major languages if needed, or just show all
            setVoices(available.sort((a, b) => a.lang.localeCompare(b.lang)));
        };

        loadVoices();
        window.speechSynthesis.onvoiceschanged = loadVoices;

        return () => {
            window.speechSynthesis.onvoiceschanged = null;
        };
    }, []);

    const previewVoice = (voice: SpeechSynthesisVoice) => {
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(previewText);
        utterance.voice = voice;
        utterance.lang = voice.lang; // Important for some engines
        window.speechSynthesis.speak(utterance);
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
            <div className="relative bg-[#1a1a1a] border border-[#ffd700]/30 rounded-xl shadow-2xl max-w-lg w-full flex flex-col overflow-hidden">
                <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/40">
                    <h2 className="text-[#ffd700] font-bold text-xl flex items-center gap-2">
                        <Mic size={20} /> Voz do Narrador
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-white p-2 rounded-full hover:bg-white/10">
                        <X size={20} />
                    </button>
                </div>

                <div className="p-6 space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm text-gray-400 uppercase tracking-wider">Testar Frase</label>
                        <input
                            type="text"
                            value={previewText}
                            onChange={(e) => setPreviewText(e.target.value)}
                            className="w-full bg-black/30 border border-white/10 rounded p-3 text-gray-200 focus:border-[#ffd700]/50 outline-none"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm text-gray-400 uppercase tracking-wider">Vozes Disponíveis ({voices.length})</label>
                        <div className="max-h-60 overflow-y-auto custom-scrollbar border border-white/10 rounded bg-black/20">
                            {voices.length === 0 && (
                                <div className="p-4 text-center text-gray-500 italic">
                                    Nenhuma voz detectada. Tente recarregar ou verifique as configurações do navegador.
                                </div>
                            )}
                            {voices.map((voice) => (
                                <div
                                    key={voice.name + voice.lang}
                                    onClick={() => {
                                        onSelectVoice(voice);
                                        previewVoice(voice);
                                    }}
                                    className={`p-3 flex items-center justify-between cursor-pointer transition-colors border-b border-white/5 last:border-0
                                        ${currentVoice?.name === voice.name ? 'bg-[#ffd700]/10 text-[#ffd700]' : 'hover:bg-white/5 text-gray-300'}
                                    `}
                                >
                                    <div className="flex flex-col">
                                        <span className="font-bold text-sm">{voice.name}</span>
                                        <span className="text-xs opacity-60">{voice.lang}</span>
                                    </div>
                                    {currentVoice?.name === voice.name && <Check size={16} />}
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-white/10 bg-black/40 flex justify-end">
                    <button
                        onClick={onClose}
                        className="bg-[#ffd700] hover:bg-[#ffe033] text-black font-bold py-2 px-6 rounded transition-transform active:scale-95"
                    >
                        Confirmar
                    </button>
                </div>
            </div>
        </div>
    );
};

export default VoiceSettings;
