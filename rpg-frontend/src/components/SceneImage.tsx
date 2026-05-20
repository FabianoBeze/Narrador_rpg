import React, { useState, useEffect } from 'react';

const SceneImage = ({ description }: { description: string }) => {
    const [imageUrl, setImageUrl] = useState<string | null>(null);

    useEffect(() => {
        const seed = Math.floor(Math.random() * 1000000);
        // Truncate description to avoid URL length issues and add style keywords
        const cleanDesc = description.slice(0, 400); // Pollinations works better with shorter prompts
        const prompt = `${cleanDesc}, fantasy art, detailed, cinematic lighting, 8k resolution`;
        const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?seed=${seed}&nologo=true&enhance=true&width=1024&height=600`;

        console.log("🎨 NEW SCENE GENERATED:", cleanDesc.substring(0, 20) + "...", "SEED:", seed);
        setImageUrl(url);
    }, [description]);

    if (!imageUrl) return <div className="animate-pulse h-64 bg-white/5 rounded-xl"></div>;

    return (
        <div className="mt-4 rounded-xl overflow-hidden border border-[#ffd700]/30 shadow-lg relative group">
            <img
                src={imageUrl}
                alt="Cena"
                className="w-full h-auto object-cover max-h-80 transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none"></div>
            <div className="absolute bottom-2 left-2 text-xs text-white/70 font-sans italic">
                Visualizado por IA
            </div>
        </div>
    );
};

export default SceneImage;
