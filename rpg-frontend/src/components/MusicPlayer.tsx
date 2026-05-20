import React, { useEffect, useRef, useState } from 'react';
import { Music, Volume2, VolumeX, SkipForward } from 'lucide-react';

interface MusicPlayerProps {
    system: string;
    isMuted: boolean;
    masterVolume: number;
    onVolumeChange: (vol: number) => void;
}

// Curated Ambience Tracks (YouTube Video IDs) - GENERIC/SAFE
const PLAYLISTS: Record<string, string[]> = {
    'D&D': [
        'w0sCk7QxQyE', // Epic Fantasy Music (Adventure)
        'lE6RYpe9IT0', // Medieval Tavern
        '5lZR3O_jkam', // Campfire
    ],
    'Cyberpunk': [
        'yIQd2Ya0Ziw', // Cyberpunk Rain (Generic)
        '8wLwxmjrZn8', // Blade Runner Ambience
        'Z6K3-Hk-p5o', // Sci-Fi Lab
    ],
    'Vampire': [
        'ivpZ97hG0T4', // Gothic Ambience
        'ad_1qXp_2O0', // Dark Classical
        'r26j20K9Q1E', // Vampire Mood
    ],
    'GURPS': [
        'IQf-jSj_xQs', // Spaceship
        'jX6kn9_U8qk', // City Rain
    ]
};

const MusicPlayer: React.FC<MusicPlayerProps> = ({ system, isMuted, masterVolume, onVolumeChange }) => {
    // 1. State
    const [currentTrackIndex, setCurrentTrackIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [status, setStatus] = useState("Init");
    const [isExpanded, setIsExpanded] = useState(false);

    // 2. Refs
    const playerRef = useRef<any>(null);

    // 3. Helper Functions
    const getPlaylist = () => {
        if (system.includes('D&D') || system.includes('Dung')) return PLAYLISTS['D&D'];
        if (system.includes('Cyberpunk') || system.includes('Neo')) return PLAYLISTS['Cyberpunk'];
        if (system.includes('Vampire') || system.includes('Gotico')) return PLAYLISTS['Vampire'];
        if (system.includes('GURPS') || system.includes('Space')) return PLAYLISTS['GURPS'];
        return PLAYLISTS['D&D'];
    };

    const playlist = getPlaylist();
    const videoId = playlist[currentTrackIndex % playlist.length];

    // 4. Player Callbacks
    const onPlayerReady = (event: any) => {
        setStatus("Ready");
        // Apply current volume (0-100 for YouTube)
        event.target.setVolume(masterVolume * 100);
        if (!isMuted) {
            event.target.playVideo();
        }
    };

    const initializePlayer = () => {
        if (!window.YT) return;

        try {
            if (playerRef.current && playerRef.current.loadVideoById) {
                playerRef.current.loadVideoById(videoId);
            } else {
                playerRef.current = new window.YT.Player('youtube-audio-player', {
                    height: '100%',
                    width: '100%',
                    videoId: videoId,
                    playerVars: {
                        'autoplay': 0,
                        'controls': 1,
                        'loop': 1,
                        'origin': window.location.origin
                    },
                    events: {
                        'onReady': onPlayerReady,
                        'onError': (e: any) => setStatus("Error: " + e.data),
                        'onStateChange': (e: any) => {
                            if (e.data === 1) setIsPlaying(true);
                            if (e.data === 2) setIsPlaying(false);
                        }
                    }
                });
            }
        } catch (e) {
            console.error("Player Init Error", e);
        }
    };

    // 5. Effects

    // Init Logic
    useEffect(() => {
        if (!window.YT) {
            if (!document.getElementById('yt-api-script')) {
                const tag = document.createElement('script');
                tag.src = "https://www.youtube.com/iframe_api";
                tag.id = 'yt-api-script';
                document.body.appendChild(tag);
                window.onYouTubeIframeAPIReady = () => initializePlayer();
            }
        } else {
            initializePlayer();
        }
    }, [videoId]);

    // Volume Sync
    useEffect(() => {
        if (playerRef.current && typeof playerRef.current.setVolume === 'function') {
            playerRef.current.setVolume(masterVolume * 100);
        }
    }, [masterVolume]);

    // Mute Logic
    useEffect(() => {
        if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
            if (isMuted) {
                playerRef.current.pauseVideo();
            } else {
                playerRef.current.playVideo();
                playerRef.current.setVolume(masterVolume * 100);
            }
        }
    }, [isMuted]);

    const nextTrack = () => {
        setCurrentTrackIndex((prev) => (prev + 1) % playlist.length);
    };

    const togglePlay = () => {
        if (playerRef.current && typeof playerRef.current.playVideo === 'function') {
            if (isPlaying) playerRef.current.pauseVideo();
            else playerRef.current.playVideo();
        }
    };

    // Render Logic
    if (!isExpanded) {
        return (
            <div className="fixed bottom-4 left-4 z-50">
                <button
                    onClick={() => setIsExpanded(true)}
                    className="bg-black/80 hover:bg-black text-[#ffd700] p-3 rounded-full border border-[#ffd700]/30 shadow-lg transition-transform hover:scale-110 flex items-center justify-center animate-pulse-slow"
                    title="Expandir Music Player"
                >
                    <Music size={20} className={isPlaying ? "animate-spin-slow" : ""} />
                </button>
                {/* Hidden Player */}
                <div className="w-0 h-0 overflow-hidden absolute pointer-events-none opacity-0">
                    <div id="youtube-audio-player"></div>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed bottom-4 left-4 z-50 bg-black/90 text-white p-3 rounded-xl border border-gray-700/50 shadow-2xl w-64 font-sans text-xs animate-in slide-in-from-left duration-300 backdrop-blur-md">
            <div className="flex justify-between items-center mb-3 border-b border-white/10 pb-2">
                <div className="flex items-center gap-2">
                    <Music size={14} className="text-[#ffd700]" />
                    <span className="font-bold text-[#ffd700] uppercase tracking-wider">{system} Radio</span>
                </div>
                <button onClick={() => setIsExpanded(false)} className="text-gray-400 hover:text-white">
                    <VolumeX size={14} />
                </button>
            </div>

            {/* Controls Row */}
            <div className="flex items-center justify-between gap-2 mb-2">
                <div className="text-[10px] text-gray-400 truncate flex-1">{status === "Ready" ? "Tocando..." : status}</div>

                <div className="flex gap-2">
                    <button onClick={togglePlay} className="hover:text-[#ffd700] transition-colors p-1">
                        {isPlaying ? <span className="font-mono font-bold text-lg">||</span> : <span className="font-mono font-bold text-lg">▶</span>}
                    </button>
                    <button onClick={nextTrack} className="hover:text-[#ffd700] transition-colors p-1">
                        <SkipForward size={14} />
                    </button>
                </div>
            </div>

            {/* Volume Slider */}
            <div className="bg-white/5 rounded-lg p-2">
                <div className="flex items-center gap-2 mb-1">
                    <Volume2 size={12} className="text-gray-400" />
                    <span className="text-[10px] text-gray-400">Volume Global</span>
                </div>
                <div className="flex items-center gap-2">
                    <input
                        type="range"
                        min="0"
                        max="100"
                        value={masterVolume * 100}
                        onChange={(e) => onVolumeChange(Number(e.target.value) / 100)}
                        className="w-full h-1 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-[#ffd700] hover:accent-[#ffe033]"
                    />
                    <span className="text-[10px] font-mono text-[#ffd700] w-6 text-right">{Math.round(masterVolume * 100)}%</span>
                </div>
            </div>

            {/* Hidden Video Container */}
            <div className="w-0 h-0 overflow-hidden absolute pointer-events-none opacity-0">
                <div id="youtube-audio-player"></div>
            </div>
        </div>
    );
};

export default MusicPlayer;
