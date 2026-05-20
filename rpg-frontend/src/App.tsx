import React, { useState, useEffect, useRef, useCallback } from 'react';
import axios from 'axios';
import { Send, Volume2, VolumeX, Menu, User as UserIcon, BookOpen, Scroll, ChevronRight, Dices, Mic, MicOff, Save, CheckCircle, Loader2, Map } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import NewCharacterSheet from './components/NewCharacterSheet';
import SceneImage from './components/SceneImage';
import DiceRoller from './components/DiceRoller';
import Inventory from './components/Inventory';
import MusicPlayer from './components/MusicPlayer';
import CombatOverlay from './components/CombatOverlay';
import MapModal from './components/MapModal';
import VoiceSettings from './components/VoiceSettings'; // New Import
import AuthForm from './components/AuthForm'; // Importar o componente de autenticação

// Duplicate import removed

// Types
interface Interaction {
    id: number;
    turn_number: number;
    player_input: string;
    narrator_response: string;
    scene_description?: string;
    combat_start?: boolean;
    combat_end?: boolean;
    enemies?: any[];
}

interface Campaign {
    id: number;
    title: string;
    current_context: string;
    character?: {
        name: string;
        character_class: string;
        stats: any;
        inventory?: string[];
    };
    system?: string;
    combat_state?: {
        active: boolean;
        enemies: any[];
        turn: number;
    };
}



function App() {
    const [input, setInput] = useState("");
    const [interactions, setInteractions] = useState<Interaction[]>([]);
    const [campaign, setCampaign] = useState<Campaign | null>(null);
    const [loading, setLoading] = useState(false);
    const [vfxClass, setVfxClass] = useState(""); // For screen effects
    const [showSidebar, setShowSidebar] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false); // Novo estado para controle de autenticação
    const [csrfToken, setCsrfToken] = useState<string | null>(null); // Estado para armazenar o CSRF token // Novo estado para controle de autenticação

    // Audio State5
    const [isMuted, setIsMuted] = useState(false); // Default to muted to allow autoplay on first interaction
    const [volume, setVolume] = useState(0.8); // Global Volume (0.0 to 1.0)
    const [isSpeaking, setIsSpeaking] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [showMap, setShowMap] = useState(false);
    const [showVoiceSettings, setShowVoiceSettings] = useState(false);
    const [selectedVoice, setSelectedVoice] = useState<SpeechSynthesisVoice | null>(null);

    // Save State
    const [saveStatus, setSaveStatus] = useState<'saved' | 'saving' | 'error'>('saved');

    const lastSpokenIdRef = useRef<number | null>(null);
    const saveTimeoutRef = useRef<number | null>(null);

    // Flow States
    const [showMainMenu, setShowMainMenu] = useState(true);
    const [showSystemSelection, setShowSystemSelection] = useState(false);
    const [showCharacterCreation, setShowCharacterCreation] = useState(false);
    const [selectedSystem, setSelectedSystem] = useState<string>("");
    // const [showSidebar, setShowSidebar] = useState(false); // Removed duplicate
    // const [showSidebar, setShowSidebar] = useState(false); // Removed duplicate
    const [showDiceRoller, setShowDiceRoller] = useState(false);

    // Combat State
    const [combatMode, setCombatMode] = useState(false);
    const [enemies, setEnemies] = useState<any[]>([]);

    const handleCombatAction = async (action: string, target?: string) => {
        // Construct detailed action description
        let actionDesc = `[AÇÃO DE COMBATE: ${action}]`;
        if (target) actionDesc += ` contra ${target}`;

        // Add random roll for flavor (Backend/AI handles logic, this is prompt reinforcement)
        if (action === "ATACAR") {
            const roll = Math.floor(Math.random() * 20) + 1;
            actionDesc += ` (Rolagem: ${roll})`;
            playSfx('attack');
        }

        // Send to chat as player input
        setInput(actionDesc);
        handleSend(actionDesc);
    };

    const messagesEndRef = useRef<HTMLDivElement>(null);

    // Configura Axios para enviar o token CSRF
    useEffect(() => {
        axios.defaults.xsrfCookieName = 'csrftoken';
        axios.defaults.xsrfHeaderName = 'X-CSRFToken';
        axios.defaults.withCredentials = true;
    }, []);

    const fetchCampaigns = useCallback(async () => {
        try {
            const res = await axios.get('/api/campaigns/');
            if (res.data.results && res.data.results.length > 0) {
                const camp = res.data.results[0];
                setCampaign(camp);
                setInteractions(camp.interactions || []);

                // Restore Combat State
                if (camp.combat_state && camp.combat_state.active) {
                    setCombatMode(true);
                    setEnemies(camp.combat_state.enemies || []);
                }
                setShowMainMenu(true);
            } else {
                setShowMainMenu(false);
                setShowSystemSelection(true);
            }
        } catch (err) {
            console.error("Failed to fetch campaign", err);
            setShowSystemSelection(true);
        }
    }, []);

    const fetchAuthStatus = useCallback(async () => {
        try {
            const res = await axios.get('/auth/status/');
            // Após qualquer requisição axios, o cookie csrftoken deve estar disponível.
            // Precisamos lê-lo de document.cookie.
            const token = document.cookie.split('; ').find(row => row.startsWith('csrftoken='))?.split('=')[1];
            if (token) {
                setCsrfToken(token);
            } else {
                console.warn("CSRF token not found in cookies after auth status check.");
            }

            if (res.data.isAuthenticated) {
                setIsAuthenticated(true);
            } else {
                setIsAuthenticated(false);
            }
        } catch (err) {
            console.error("Failed to check auth status", err);
            setIsAuthenticated(false);
        }
    }, []);

    // Initial check for authentication status
    useEffect(() => {
        fetchAuthStatus();
    }, [fetchAuthStatus]);

    // Fetch campaigns only if authenticated
    useEffect(() => {
        if (isAuthenticated) {
            fetchCampaigns();
        }
    }, [isAuthenticated, fetchCampaigns]);

    // Auto-scroll
    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [interactions]);

    // TTS Logic
    const speak = (text: string) => {
        if (isMuted || !text) return;

        // Clean text (remove tags like [SCENE: ...], [ADD: ...])
        let cleanText = text.replace(/\[.*?\]/g, '');

        // Remove markdown symbols (*, #, `, -, >, etc.) to avoid reading them
        cleanText = cleanText.replace(/[*#`_~>]/g, '');

        cleanText = cleanText.trim();
        if (!cleanText) return;

        window.speechSynthesis.cancel(); // Stop previous
        const utterance = new SpeechSynthesisUtterance(cleanText);
        utterance.lang = 'pt-BR';
        if (selectedVoice) {
            utterance.voice = selectedVoice;
            utterance.lang = selectedVoice.lang; // Ensure lang matches voice
        }
        utterance.rate = 1.0;
        utterance.pitch = 1.0;
        utterance.volume = volume; // Sync with master volume

        utterance.onstart = () => setIsSpeaking(true);
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);

        window.speechSynthesis.speak(utterance);
    };

    const cancelSpeech = () => {
        window.speechSynthesis.cancel();
        setIsSpeaking(false);
    };

    const toggleMute = () => {
        if (!isMuted) {
            cancelSpeech();
        }
        setIsMuted(!isMuted);
    };

    // SFX Helper
    const playSfx = (type: 'combat_start' | 'attack' | 'victory' | 'dice') => {
        if (isMuted) return;

        let audioSrc = "";
        switch (type) {
            case 'combat_start':
                audioSrc = "https://cdn.freesound.org/previews/336/336899_4939433-lq.mp3"; // Drama sting
                break;
            case 'attack':
                audioSrc = "https://cdn.freesound.org/previews/566/566435_10857329-lq.mp3"; // Sword swish
                break;
            case 'victory':
                audioSrc = "https://cdn.freesound.org/previews/270/270404_5123851-lq.mp3"; // Fanfare
                break;
            case 'dice':
                audioSrc = "https://cdn.freesound.org/previews/276/276233_5123851-lq.mp3"; // Dice shake
                break;
        }

        if (audioSrc) {
            const audio = new Audio(audioSrc);
            audio.volume = volume; // Use global volume
            audio.play().catch(e => console.log("Audio play failed", e));
        }
    };

    // Auto-narrate new responses
    useEffect(() => {
        if (interactions.length > 0) {
            const lastTurn = interactions[interactions.length - 1];
            // Only speak if it's a new turn, has a response, and isn't just "..."
            if (lastTurn.id !== lastSpokenIdRef.current && lastTurn.narrator_response && lastTurn.narrator_response !== "...") {
                lastSpokenIdRef.current = lastTurn.id;
                speak(lastTurn.narrator_response);
            }
        }
    }, [interactions, isMuted]);

    // Auto-Save Campaign (Inventory, Stats, Context)
    useEffect(() => {
        if (!campaign) return;

        // Debounce save to avoid spamming API
        if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);

        setSaveStatus('saving');

        saveTimeoutRef.current = setTimeout(async () => {
            try {
                await axios.patch(`/api/campaigns/${campaign.id}/`, {
                    character: campaign.character
                });
                setSaveStatus('saved');
            } catch (err) {
                console.error("Auto-save failed", err);
                setSaveStatus('error');
            }
        }, 2000); // Wait 2s after last change

        return () => {
            if (saveTimeoutRef.current) clearTimeout(saveTimeoutRef.current);
        };
    }, [campaign?.character?.inventory, campaign?.character?.stats]); // Watch specifically for character changes

    const fetchCampaign = async () => {
        try {
            const res = await axios.get('/api/campaigns/');
            if (res.data.results && res.data.results.length > 0) {
                const camp = res.data.results[0];
                setCampaign(camp);
                setInteractions(camp.interactions || []);

                // Restore Combat State
                if (camp.combat_state && camp.combat_state.active) {
                    setCombatMode(true);
                    setEnemies(camp.combat_state.enemies || []);
                }

                setShowMainMenu(true); // Show menu instead of auto-playing
            } else {
                setShowMainMenu(false);
                setShowSystemSelection(true);
            }
        } catch (err) {
            console.error("Failed to fetch campaign", err);
            setShowSystemSelection(true);
        }
    };

    const handleSystemSelect = (system: string) => {
        setSelectedSystem(system);
        setShowSystemSelection(false);
        setShowCharacterCreation(true);
    };

    const handleCharacterSubmit = async (charData: any) => {
        setLoading(true);
        try {
            // Create campaign WITH character data in one go
            const newCamp = await axios.post('/api/campaigns/', {
                title: `Aventura de ${charData.name}`,
                system: selectedSystem,
                description: `Uma nova aventura de ${selectedSystem} se inicia para ${charData.name}.`,
                character: {
                    ...charData,
                    inventory: [] // Default empty inventory
                }
            });
            setCampaign(newCamp.data);
            setShowCharacterCreation(false);
        } catch (err) {
            console.error("Failed to create", err);
            alert("Erro ao criar personagem. Tente novamente.");
        } finally {
            setLoading(false);
        }
    };

    const handleSend = async (overrideText?: string) => {
        cancelSpeech(); // Stop talking when user acts
        const textToSend = overrideText || input;
        if (!textToSend.trim() || !campaign) return;

        setLoading(true);
        if (!overrideText) setInput("");

        const tempId = Date.now();
        let fullResponseContent = "";
        let currentNarratorResponse = ""; // Para acumular a resposta do narrador
        const newInteraction = {
            id: tempId,
            turn_number: interactions.length + 1,
            player_input: textToSend,
            narrator_response: "" // Começa vazio
        };

        setInteractions(prev => [...prev, newInteraction]);

        console.log("CSRF Token before send:", csrfToken);
        console.log("Is Authenticated before send:", isAuthenticated); // Adicionado para depuração
        console.log("CSRF Token before send:", csrfToken); // Para depuração
        console.log("Is Authenticated before send:", isAuthenticated); // Para depuração
 
         try {
             // Usar fetch para streaming
            const response = await fetch(`/api/campaigns/${campaign.id}/add_interaction/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken || '',
                },
                body: JSON.stringify({ input: textToSend }),
                credentials: 'include', // Adicionar esta linha
            });

            if (!response.ok) {
                // Lida com erros HTTP aqui, antes de tentar ler o corpo da resposta.
                if (response.status === 404) {
                    alert("Esta aventura não existe mais. Iniciando uma nova...");
                    setCampaign(null);
                    setInteractions([]);
                    setShowSystemSelection(true);
                    setShowSidebar(false);
                    setLoading(false);
                    return;
                }
                // Para outros erros HTTP, tenta obter uma mensagem de erro do corpo da resposta.
                let errorBody = "Erro desconhecido";
                try {
                    const errorJson = await response.json();
                    errorBody = errorJson.error || JSON.stringify(errorJson);
                } catch (e) {
                    errorBody = response.statusText || `HTTP error! status: ${response.status}`;
                }
                throw new Error(`Erro Arcando: ${errorBody}`);
            }

            if (!response.body) {
                throw new Error("Resposta do servidor não contém corpo de streaming.");
            }

            const reader = response.body.getReader();
            const decoder = new TextDecoder();
            let done = false;

            while (!done && reader) {
                const { value, done: readerDone } = await reader.read();
                done = readerDone;
                const chunk = decoder.decode(value, { stream: true });

                currentNarratorResponse += chunk;
                fullResponseContent += chunk; // Acumula para processamento final (TTS, tags)

                // Atualiza a interação com a resposta parcial
                setInteractions(prev => prev.map(i => i.id === tempId ? { ...i, narrator_response: currentNarratorResponse } : i));
            }

            // Após a conclusão do streaming, processa o fullResponseContent
            let finalNarratorText = fullResponseContent;
            let finalNarratorTags = "";
            let combatStart = false;
            let combatEnd = false;
            let enemiesData: any[] = [];
            let inventoryData: any[] = [];

            try {
                // Tenta analisar a resposta completa como JSON para tags, combate, inventário
                if (fullResponseContent.trim().startsWith('{')) {
                    const parsedFullResponse = JSON.parse(fullResponseContent);
                    if (parsedFullResponse.narrator_response) {
                        finalNarratorText = parsedFullResponse.narrator_response;
                    }
                    // A chave 'Tags' não é enviada pelo backend no JSON final, então removemos esta lógica.
                    // if (parsedFullResponse.Tags) {
                    //     finalNarratorTags = parsedFullResponse.Tags;
                    // }
                    if (parsedFullResponse.combat_start) {
                        combatStart = parsedFullResponse.combat_start;
                        enemiesData = parsedFullResponse.enemies || [];
                    }
                    if (parsedFullResponse.combat_end) {
                        combatEnd = parsedFullResponse.combat_end;
                    }
                    if (parsedFullResponse.enemies) { // Para atualizações de combate
                        enemiesData = parsedFullResponse.enemies;
                    }
                    if (parsedFullResponse.inventory) {
                        inventoryData = parsedFullResponse.inventory;
                    }
                }
            } catch (e) {
                console.warn("A resposta completa não era um JSON válido, tratando como texto simples.", e);
                // Se não for JSON, finalNarratorText já é fullResponseContent
            }

            // Atualização final da interação com a narrativa potencialmente analisada
            // Limpeza adicional do texto do narrador
            finalNarratorText = finalNarratorText
                .replace(/```(?:json|JSON)?\n?([\s\S]*?)\n?```/g, '$1') // Remove code blocks markers
                .replace(/```/g, '') // Remove any remaining backticks
                .replace(/\n\s*\n/g, '\n') // Replace multiple newlines with a single one
                .trim(); // Trim whitespace

            setInteractions(prev => prev.map(i => i.id === tempId ? { ...i, narrator_response: finalNarratorText } : i));

            // Fala a resposta final
            speak(finalNarratorText);

            // Verifica Início/Fim/Atualização de Combate
            if (combatStart) {
                setCombatMode(true);
                setEnemies(enemiesData);
                setVfxClass("animate-flash-red");
                playSfx('combat_start');
                setTimeout(() => setVfxClass(""), 500);
            } else if (combatEnd) {
                setCombatMode(false);
                setEnemies([]);
                setVfxClass("animate-pulse-green"); // Pulso de vitória
                playSfx('victory');
                setTimeout(() => setVfxClass(""), 1000);
            } else if (combatMode && enemiesData.length > 0) { // Verifica se enemiesData não está vazio para atualização
                // Atualiza inimigos se estiver em combate e novos dados retornaram
                setEnemies(enemiesData);
            }

            // Atualiza inventário se retornado
            if (inventoryData.length > 0 && campaign.character) {
                setCampaign(prev => prev ? {
                    ...prev,
                    character: {
                        ...prev.character!,
                        inventory: inventoryData
                    }
                } : null);
            }

                } catch (err: any) {
            console.error("Failed to send", err);
            // O tratamento de 404 agora está dentro do bloco `if (!response.ok)`.
            // Este bloco catch lidará com outros erros de rede ou erros lançados explicitamente.
            const errorMsg = err.message || "Erro de conexão desconhecido";
            setInteractions(prev => prev.map(i => i.id === tempId ? { ...i, narrator_response: `❌ **Erro Arcando:** ${errorMsg}` } : i));

        } finally {
            setLoading(false);
        }
    };

    // Helper to parse tags like [ADD: Item] or [REMOVE: Item]
    const parseInventoryTags = (text: string, currentInventory: string[]): string[] => {
        let newInventory = [...currentInventory];

        // Find [ADD: Item]
        const addMatches = text.matchAll(/\[ADD:\s*(.*?)\]/g);
        for (const match of addMatches) {
            const item = match[1].trim();
            if (item && !newInventory.includes(item)) {
                newInventory.push(item);
                // Optional: Play sound or show notification
            }
        }

        // Find [REMOVE: Item]
        const removeMatches = text.matchAll(/\[REMOVE:\s*(.*?)\]/g);
        for (const match of removeMatches) {
            const item = match[1].trim();
            if (item) {
                newInventory = newInventory.filter(i => i.toLowerCase() !== item.toLowerCase());
            }
        }

        return newInventory;
    };

    // Hook to check for tags whenever interactions change (specifically the last narrator message)
    useEffect(() => {
        if (interactions.length > 0) {
            const lastInteraction = interactions[interactions.length - 1];
            if (lastInteraction.narrator_response && campaign?.character) {
                const currentInv = campaign.character.inventory || [];
                const updatedInv = parseInventoryTags(lastInteraction.narrator_response, currentInv);

                // Only update if changed
                if (JSON.stringify(updatedInv) !== JSON.stringify(currentInv)) {
                    setCampaign(prev => prev ? {
                        ...prev,
                        character: {
                            ...prev.character!,
                            inventory: updatedInv
                        }
                    } : null);
                }
            }
        }
    }, [interactions.length, interactions[interactions.length - 1]?.narrator_response]);

    const handleReset = async () => {
        if (campaign && !confirm("Tem certeza? Isso apagará a história atual.")) return;

        cancelSpeech();
        try {
            // Delete current campaign if exists
            if (campaign) {
                await axios.delete(`/api/campaigns/${campaign.id}/`);
            }
            // Reset states
            setCampaign(null);
            setInteractions([]);
            setSelectedSystem("");
            setShowCharacterCreation(false);

            // Force return to system selection
            setShowSystemSelection(true);
            setShowSidebar(false);

        } catch (err) {
            console.error("Failed to reset", err);
            alert("Erro ao resetar campanha. Tente atualizar a página.");
        } finally {
            setLoading(false);
        }
    };

    const handleRollDice = () => {
        const system = campaign?.system || "D&D";
        let result = 0;
        let dieType = "D20";

        if (system === 'Cyberpunk' || system === 'Vampire') {
            result = Math.floor(Math.random() * 10) + 1;
            dieType = "D10";
        } else if (system === 'GURPS') {
            const d1 = Math.floor(Math.random() * 6) + 1;
            const d2 = Math.floor(Math.random() * 6) + 1;
            const d3 = Math.floor(Math.random() * 6) + 1;
            result = d1 + d2 + d3;
            dieType = "3d6";
        } else {
            // Default D&D
            result = Math.floor(Math.random() * 20) + 1;
            dieType = "D20";
        }

        const msg = `🎲 *Joga ${dieType} e tira ${result}*`;
        handleSend(msg);
    };

    // Voice Input Logic
    const toggleListening = () => {
        if (isListening) {
            setIsListening(false);
            return;
        }

        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            alert("Seu navegador não suporta reconhecimento de voz.");
            return;
        }

        const recognition = new SpeechRecognition();
        recognition.lang = 'pt-BR';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => {
            setIsListening(true);
        };

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(prev => prev + (prev ? " " : "") + transcript);
        };

        recognition.onerror = (event: any) => {
            console.error("Speech error", event.error);
            setIsListening(false);
        };

        recognition.onend = () => {
            setIsListening(false);
        };

        recognition.start();
    };

    if (!isAuthenticated) {
        return (
            <div className="flex items-center justify-center min-h-screen bg-[#0b0b15] text-white">
                <AuthForm onAuthSuccess={fetchAuthStatus} />
            </div>
        );
    }

    // 0. Main Menu Screen
    if (showMainMenu && campaign) {
        return (
            <div className="relative flex items-center justify-center h-screen overflow-hidden font-serif bg-[#0b0b15]">
                <div
                    className="absolute inset-0 z-0 bg-cover bg-center opacity-40 animate-pulse-slow"
                    style={{
                        backgroundImage: `url('https://images.unsplash.com/photo-1519074069444-1ba4fff66d16?q=80&w=2000&auto=format&fit=crop')`
                    }}
                ></div>

                <div className="relative z-10 p-8 max-w-md w-full text-center space-y-8 animate-in fade-in zoom-in duration-700">
                    <h1 className="text-6xl text-[#ffd700] font-fantasy drop-shadow-[0_0_25px_rgba(255,215,0,0.6)] mb-2">
                        RPG Solo
                    </h1>
                    <div className="h-px w-32 bg-gradient-to-r from-transparent via-[#ffd700] to-transparent mx-auto opacity-50 mb-8"></div>

                    <div className="space-y-4">
                        <button
                            onClick={() => setShowMainMenu(false)}
                            className="w-full bg-[#ffd700]/10 hover:bg-[#ffd700]/20 border border-[#ffd700]/50 text-[#ffd700] p-4 rounded-xl font-bold uppercase tracking-widest transition-all hover:scale-105 hover:shadow-[0_0_20px_rgba(255,215,0,0.2)] flex items-center justify-center gap-3 group"
                        >
                            <span>Continuar Aventura</span>
                            <ChevronRight className="group-hover:translate-x-1 transition-transform" />
                        </button>

                        <div className="text-xs text-gray-500 font-mono">
                            {campaign.title} • {campaign.system} <br />
                            {campaign.character?.name}
                        </div>

                        <button
                            onClick={handleReset}
                            className="w-full text-gray-500 hover:text-white p-3 rounded-xl text-sm uppercase tracking-wider transition-colors hover:bg-white/5 mt-8"
                        >
                            Nova Aventura
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // 1. System Selection Screen
    if (showSystemSelection) {
        return (
            <div className="relative flex items-center justify-center h-screen overflow-hidden font-serif">
                {/* Background Image */}
                <div
                    className="absolute inset-0 z-0 bg-cover bg-center bg-no-repeat transform scale-105 animate-slow-zoom"
                    style={{
                        backgroundImage: `url('https://images.unsplash.com/photo-1518066000714-58c45f1a2c0a?q=80&w=2000&auto=format&fit=crop'), linear-gradient(to bottom, #0b0b15, #1a1a2e)`,
                        filter: 'brightness(0.4)'
                    }}
                ></div>

                {/* Content Overlay */}
                <div className="relative z-10 w-full h-full flex items-center justify-center p-6 overflow-y-auto custom-scrollbar">
                    <div className="max-w-4xl w-full space-y-8 animate-in fade-in zoom-in duration-500 my-auto text-center">
                        <h1 className="text-4xl md:text-6xl text-[#ffd700] mb-2 font-fantasy drop-shadow-[0_0_10px_rgba(255,215,0,0.5)]">
                            Escolha seu Destino
                        </h1>
                        <p className="text-gray-300 mb-8 font-sans text-lg drop-shadow-md">
                            Selecione o sistema de RPG para sua nova aventura.
                        </p>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* D&D Card */}
                            <button
                                onClick={() => handleSystemSelect("D&D")}
                                className="group relative overflow-hidden bg-black/60 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-[#ffd700] transition-all hover:scale-105 text-left shadow-2xl hover:shadow-[0_0_20px_rgba(255,215,0,0.3)] h-48 flex flex-col justify-end"
                            >
                                <div
                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                                    style={{ backgroundImage: `url('/bg-dnd-custom.png')` }}
                                ></div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                                <div className="relative z-10">
                                    <h3 className="text-2xl text-[#ffd700] font-fantasy mb-1 drop-shadow-md">Dungeons & Dragons</h3>
                                    <p className="text-sm text-gray-200 font-sans shadow-black drop-shadow-md">Fantasia Épica. Magia, dragões e masmorras.</p>
                                </div>
                            </button>

                            {/* Cyberpunk Card */}
                            <button
                                onClick={() => handleSystemSelect("Cyberpunk")}
                                className="group relative overflow-hidden bg-black/60 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-[#00ff9d] transition-all hover:scale-105 text-left shadow-2xl hover:shadow-[0_0_20px_rgba(0,255,157,0.3)] h-48 flex flex-col justify-end"
                            >
                                <div
                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                                    style={{ backgroundImage: `url('/bg-cyberpunk-custom.png')` }}
                                ></div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                                <div className="relative z-10">
                                    <h3 className="text-2xl text-[#00ff9d] font-mono mb-1 drop-shadow-md" style={{ fontFamily: 'Courier New' }}>Cyberpunk</h3>
                                    <p className="text-sm text-gray-200 font-sans shadow-black drop-shadow-md">High Tech, Low Life. Implantes e neon.</p>
                                </div>
                            </button>

                            {/* Vampire Card */}
                            <button
                                onClick={() => handleSystemSelect("Vampire")}
                                className="group relative overflow-hidden bg-black/60 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-[#ff003c] transition-all hover:scale-105 text-left shadow-2xl hover:shadow-[0_0_20px_rgba(255,0,60,0.3)] h-48 flex flex-col justify-end"
                            >
                                <div
                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                                    style={{ backgroundImage: `url('/bg-vampire-custom.png')` }}
                                ></div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                                <div className="relative z-10">
                                    <h3 className="text-2xl text-[#ff003c] font-serif mb-1 drop-shadow-md">Vampire: The Masquerade</h3>
                                    <p className="text-sm text-gray-200 font-sans shadow-black drop-shadow-md">Horror Pessoal. Intrigas e a Besta Interior.</p>
                                </div>
                            </button>

                            {/* GURPS Card */}
                            <button
                                onClick={() => handleSystemSelect("GURPS")}
                                className="group relative overflow-hidden bg-black/60 backdrop-blur-sm border border-white/10 rounded-xl p-8 hover:border-[#4a90e2] transition-all hover:scale-105 text-left shadow-2xl hover:shadow-[0_0_20px_rgba(74,144,226,0.3)] h-48 flex flex-col justify-end"
                            >
                                <div
                                    className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 opacity-60 group-hover:opacity-100"
                                    style={{ backgroundImage: `url('/bg-gurps-custom.jpg')` }}
                                ></div>
                                <div className="absolute inset-0 bg-gradient-to-t from-black via-black/50 to-transparent"></div>
                                <div className="relative z-10">
                                    <h3 className="text-2xl text-[#4a90e2] font-sans mb-1 drop-shadow-md">GURPS</h3>
                                    <p className="text-sm text-gray-200 font-sans shadow-black drop-shadow-md">Genérico e Universal. Qualquer mundo, qualquer regra.</p>
                                </div>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        );
    }


    // 2. Character Creation Screen
    if (showCharacterCreation) {
        const getBgImage = () => {
            switch (selectedSystem) {
                case 'D&D': return "/bg-dnd-custom.png";
                case 'Cyberpunk': return "/bg-cyberpunk-custom.png";
                case 'Vampire': return "/bg-vampire-custom.png";
                case 'GURPS': return "/bg-gurps-custom.jpg";
                default: return "/bg-main.png";
            }
        };

        return (
            <div className="h-screen w-full flex items-center justify-center p-4 relative overflow-hidden">
                <div
                    className="absolute inset-0 z-0 bg-cover bg-center transform scale-105 blur-sm"
                    style={{
                        backgroundImage: `url('${getBgImage()}')`,
                        filter: 'brightness(0.3)'
                    }}
                ></div>

                {/* Simplified Wrapper */}
                <NewCharacterSheet
                    system={selectedSystem}
                    onSubmit={handleCharacterSubmit}
                    onCancel={() => {
                        setShowCharacterCreation(false);
                        setSelectedSystem("");
                        setShowSystemSelection(true);
                    }}
                />
            </div>
        );
    }

    const renderSidebarStats = () => {
        if (!campaign?.character?.stats) return <div className="col-span-2 text-center text-gray-500 italic">Sem atributos</div>;

        const { stats } = campaign.character;
        const system = campaign.system || "D&D";

        let displayStats: { label: string, value: any }[] = [];

        if (system === 'GURPS' && stats.attributes) {
            displayStats = [
                { label: 'ST', value: stats.attributes.ST },
                { label: 'DX', value: stats.attributes.DX },
                { label: 'IQ', value: stats.attributes.IQ },
                { label: 'HT', value: stats.attributes.HT },
                { label: 'HP', value: stats.secondary?.HP },
                { label: 'WIL', value: stats.secondary?.Will },
            ];
        } else if (system === 'Cyberpunk' && stats.stats) {
            displayStats = [
                { label: 'INT', value: stats.stats.INT },
                { label: 'REF', value: stats.stats.REF },
                { label: 'DEX', value: stats.stats.DEX },
                { label: 'COO', value: stats.stats.COOL },
                { label: 'BOD', value: stats.stats.BODY },
                { label: 'EMP', value: stats.stats.EMP },
            ];
        } else if (system === 'Vampire' && stats.attributes && stats.attributes.physical) {
            displayStats = [
                { label: 'GEN', value: stats.generation },
                { label: 'HUM', value: stats.humanity },
                { label: 'WIL', value: stats.willpower },
                { label: 'BP', value: `${stats.bloodPool}/20` },
            ];
        } else {
            // Default D&D
            return Object.entries(stats)
                .filter(([key, value]) => key !== 'avatar' && key !== 'race' && typeof value !== 'object' && !Array.isArray(value))
                .slice(0, 6)
                .map(([key, value]) => (
                    <div key={key} className="bg-black/30 p-2 rounded text-center">
                        <span className="block text-[#ffd700] font-bold text-lg">{String(value)}</span>
                        <span className="opacity-70 uppercase">{key.substring(0, 3)}</span>
                    </div>
                ));
        }

        return displayStats.map(s => (
            <div key={s.label} className="bg-black/30 p-2 rounded text-center">
                <span className="block text-[#ffd700] font-bold text-lg">{s.value}</span>
                <span className="opacity-70 uppercase">{s.label}</span>
            </div>
        ));
    };

    return (
        <div className={`flex h-screen bg-[#0b0b15] text-gray-200 font-sans selection:bg-[#ffd700] selection:text-black overflow-hidden relative ${vfxClass}`}>

            {/* Dynamic Background */}
            <div key={campaign?.system || "default"} className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
                <div
                    className="absolute inset-0 bg-cover bg-center transition-all duration-1000 transform scale-105"
                    style={{
                        backgroundImage: `url('${campaign?.system === "D&D" ? "/bg-dnd-custom.png" :
                            campaign?.system === "Cyberpunk" ? "/bg-cyberpunk-custom.png" :
                                campaign?.system === "Vampire" ? "/bg-vampire-custom.png" :
                                    campaign?.system === "GURPS" ? "/bg-gurps-custom.jpg" :
                                        "/bg-main.png"
                            }')`,
                        filter: 'brightness(0.5) blur(2px)'
                    }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-[#0b0b15] via-[#0b0b15]/60 to-[#0b0b15]/80"></div>
            </div>
            {/* Sidebar (Mobile Toggle) */}
            <div className="md:hidden fixed top-4 left-4 z-50">
                <button
                    onClick={() => setShowSidebar(!showSidebar)}
                    className="p-2 bg-black/50 backdrop-blur-md rounded-lg border border-[#ffd700]/30 text-[#ffd700]"
                >
                    <Menu size={24} />
                </button>
            </div>

            {/* Sidebar (Glassmorphism) */}
            <aside className={`fixed inset-y-0 left-0 w-80 glass-panel md:relative z-40 transform ${showSidebar ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 flex flex-col p-6`}>
                <div className="mb-8 text-center hidden md:block">
                    <h1 className="text-3xl font-fantasy bg-clip-text text-transparent bg-gradient-to-r from-[#ffd700] to-[#b49f3e] drop-shadow-sm">
                        RPG Solo
                    </h1>
                    <div className="h-px w-24 bg-gradient-to-r from-transparent via-[#ffd700] to-transparent mx-auto mt-2 opacity-50"></div>
                </div>

                {/* Character Card */}
                <div className="bg-black/40 border border-[#ffd700]/20 rounded-xl p-4 mb-6 shadow-lg relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#4c1d95] via-[#ffd700] to-[#4c1d95]"></div>
                    <div className="flex items-center gap-4">
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-[#2d1b4e] to-[#000] border-2 border-[#ffd700]/50 flex items-center justify-center shadow-[0_0_15px_rgba(255,215,0,0.2)] overflow-hidden">
                            {campaign?.character?.stats?.avatar ? (
                                <img src={campaign.character.stats.avatar} alt="Avatar" className="w-full h-full object-cover" />
                            ) : (
                                <UserIcon size={32} className="text-[#ffd700]" />
                            )}
                        </div>
                        <div>
                            <h2 className="font-bold text-lg text-white">{campaign?.character?.name || "Aventureiro"}</h2>
                            <p className="text-xs text-[#9ca3af] uppercase tracking-wider">{campaign?.character?.character_class || "Viajante"}</p>
                        </div>
                    </div>
                </div>

                <div className="space-y-4 flex-1 overflow-y-auto pr-2 custom-scrollbar">
                    {/* Action Buttons */}
                    <div className="grid grid-cols-2 gap-2">
                        <button
                            onClick={() => setShowMap(true)}
                            className="bg-[#2d1b4e] hover:bg-[#3d2b5e] text-[#ffd700] py-3 px-4 rounded-xl border border-[#ffd700]/20 flex items-center justify-center gap-2 transition-all hover:scale-105 shadow-lg group"
                        >
                            <Map size={20} className="group-hover:animate-bounce" />
                            <span className="font-fantasy tracking-wider">Mapa</span>
                        </button>
                        <button className="bg-[#1e1b4b] hover:bg-[#2e2b5b] text-gray-300 py-3 px-4 rounded-xl border border-white/5 flex items-center justify-center gap-2 transition-all hover:scale-105 shadow-lg">
                            <BookOpen size={20} />
                            <span>Diário</span>
                        </button>
                    </div>

                    <div className="bg-white/5 rounded-lg p-3 border border-white/5">
                        <h3 className="text-[#ffd700] text-sm font-bold mb-2 flex items-center gap-2 uppercase tracking-wide">
                            <BookOpen size={14} /> Atributos
                        </h3>
                        <div className="grid grid-cols-2 gap-2 text-xs text-gray-300">
                            {renderSidebarStats()}
                        </div>
                    </div>

                    <div className="mt-2">
                        <Inventory
                            items={campaign?.character?.inventory || []}
                            onRemove={(item) => {
                                // Manual remove callback if needed, or interaction driven
                                if (confirm(`Remover ${item}?`)) {
                                    setCampaign(prev => prev ? {
                                        ...prev,
                                        character: {
                                            ...prev.character!,
                                            inventory: (prev.character!.inventory || []).filter(i => i !== item)
                                        }
                                    } : null);
                                }
                            }}
                        />
                    </div>
                </div>

                {/* Reset Button */}
                <div className="mt-4 pt-4 border-t border-white/10">
                    <button
                        onClick={handleReset}
                        className="w-full bg-[#1a0b2e] hover:bg-red-900/20 text-red-400 border border-red-900/30 rounded-lg p-3 flex items-center justify-center gap-2 transition-colors text-sm uppercase tracking-wide font-bold group"
                    >
                        <span>Nova Aventura</span>
                        <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col relative bg-gradient-to-b from-transparent to-black/30">
                <div onClick={() => setShowSidebar(false)} className={`fixed inset-0 bg-black/60 z-30 md:hidden ${showSidebar ? 'block' : 'hidden'}`}></div>

                {/* Audio Control */}
                <button
                    onClick={toggleMute}
                    className={`absolute top-4 right-4 z-20 p-3 rounded-full backdrop-blur-md border transition-all shadow-lg ${isMuted
                        ? 'bg-red-900/40 border-red-500/50 text-red-400 hover:bg-red-900/60'
                        : 'bg-[#ffd700]/10 border-[#ffd700]/30 text-[#ffd700] hover:bg-[#ffd700]/20 animate-pulse-slow'
                        }`}
                    title={isMuted ? "Ouvir Mestre" : "Silenciar Mestre"}
                >
                    {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
                </button>

                {/* Voice Settings Toggle */}
                {!isMuted && (
                    <button
                        onClick={() => setShowVoiceSettings(true)}
                        className="absolute top-4 right-16 z-20 p-3 rounded-full backdrop-blur-md border border-[#ffd700]/30 bg-[#ffd700]/10 text-[#ffd700] hover:bg-[#ffd700]/20 transition-all shadow-lg"
                        title="Configurar Voz"
                    >
                        <Mic size={20} />
                    </button>
                )}

                {/* Music Player */}
                {campaign && !isMuted && (
                    <MusicPlayer
                        system={campaign.system || "D&D"}
                        isMuted={isMuted}
                        masterVolume={volume}
                        onVolumeChange={setVolume}
                    />
                )}

                {/* Save Indicator */}
                <div className="absolute top-4 right-20 z-20 flex items-center gap-2 px-3 py-2 rounded-full bg-black/40 border border-white/5 backdrop-blur-md text-xs font-mono">
                    {saveStatus === 'saving' && (
                        <>
                            <Loader2 size={14} className="animate-spin text-blue-400" />
                            <span className="text-blue-400">Salvando...</span>
                        </>
                    )}
                    {saveStatus === 'saved' && (
                        <>
                            <CheckCircle size={14} className="text-green-500" />
                            <span className="text-green-500/70">Salvo</span>
                        </>
                    )}
                    {saveStatus === 'error' && (
                        <>
                            <Save size={14} className="text-red-500" />
                            <span className="text-red-500">Erro!</span>
                        </>
                    )}
                </div>

                {/* Chat Area */}
                <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-8 scroll-smooth pb-[450px]" id="chat-container">
                    <div className="max-w-4xl mx-auto space-y-6">
                        {interactions.length === 0 && (
                            <div className="text-center text-gray-500 mt-20 italic font-serif">
                                "A história ainda não foi escrita..."
                            </div>
                        )}

                        {interactions.map((turn) => (
                            <div key={turn.id} className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
                                {/* Player Bubble */}
                                <div className="flex gap-4 flex-row-reverse max-w-[90%] md:max-w-3xl ml-auto">
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="w-12 h-12 rounded-full border-2 border-[#ffd700]/50 shadow-[0_0_10px_rgba(255,215,0,0.3)] overflow-hidden flex-shrink-0 mt-1">
                                            {campaign?.character?.stats?.avatar ? (
                                                <img src={campaign.character.stats.avatar} alt="Player" className="w-full h-full object-cover" />
                                            ) : (
                                                <div className="w-full h-full bg-[#2d1b4e] flex items-center justify-center">
                                                    <UserIcon size={20} className="text-[#ffd700]" />
                                                </div>
                                            )}
                                        </div>
                                        <div className="bg-gradient-to-br from-[#2d1b4e] to-[#1e1b4b] text-gray-100 px-6 py-4 rounded-2xl rounded-tr-none border border-[#ffd700]/20 shadow-lg relative">
                                            <div className="text-sm font-sans leading-relaxed">{turn.player_input}</div>
                                        </div>
                                    </div>
                                </div>

                                {/* Narrator Bubble */}
                                <div className="flex gap-4 max-w-[90%] md:max-w-3xl mr-auto">
                                    <div className="flex flex-col items-center gap-1">
                                        <div className="w-12 h-12 rounded-full bg-[#050505] border border-[#ffd700]/30 flex-shrink-0 flex items-center justify-center shadow-lg mt-1 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/dark-leather.png')] opacity-50"></div>
                                            <span className="font-fantasy font-bold text-[#ffd700] text-xl relative z-10">GM</span>
                                        </div>
                                    </div>
                                    <div className="bg-black/60 backdrop-blur-md px-6 py-5 rounded-2xl rounded-tl-none border border-white/10 shadow-md flex-1">
                                        <div className="prose prose-invert prose-p:leading-relaxed prose-headings:font-fantasy prose-strong:text-[#ffd700] max-w-none">
                                            {turn.narrator_response === "..." ? (
                                                <div className="flex items-center gap-2 text-[#ffd700]/70 italic">
                                                    <Loader2 size={16} className="animate-spin" />
                                                    <span className="animate-pulse">O destino está sendo escrito...</span>
                                                </div>
                                            ) : (
                                                <div dangerouslySetInnerHTML={{ __html: turn.narrator_response.replace(/\n/g, '<br/>') }} />
                                            )}
                                        </div>
                                        {/* Scene Image */}
                                        {turn.scene_description && (
                                            <div className="mt-4 rounded-lg overflow-hidden border border-white/10 shadow-2xl">
                                                <SceneImage description={turn.scene_description} />
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>
                </div>

                {/* Map Modal */}
                <MapModal isOpen={showMap} onClose={() => setShowMap(false)} />

                {/* Voice Settings Modal */}
                <VoiceSettings
                    isOpen={showVoiceSettings}
                    onClose={() => setShowVoiceSettings(false)}
                    onSelectVoice={setSelectedVoice}
                    currentVoice={selectedVoice}
                />

                {/* Dice Toggle */}
                <button
                    onClick={() => setShowDiceRoller(!showDiceRoller)}
                    className="absolute bottom-24 right-4 z-20 p-4 rounded-full bg-[#1a0b2e] border border-[#ffd700]/30 text-[#ffd700] hover:bg-[#ffd700]/10 shadow-lg transition-all hover:scale-110 active:scale-95"
                    title="Abrir Dados"
                >
                    <Dices size={24} />
                </button>

                {/* Dice Roller Component */}
                {showDiceRoller && (
                    <DiceRoller
                        onClose={() => setShowDiceRoller(false)}
                        onRoll={(resultText, total, isCritical) => {
                            if (total === 1) {
                                setVfxClass("animate-shake animate-flash-red");
                                setTimeout(() => setVfxClass(""), 500);
                            } else if (isCritical && total === 20) {
                                setVfxClass("animate-flash-gold");
                                setTimeout(() => setVfxClass(""), 800);
                            }

                            const newInteraction = {
                                id: Date.now(),
                                turn_number: interactions.length + 1,
                                player_input: "🎲 Rolagem de Dados",
                                narrator_response: `<span class="${(total === 1 ? 'text-red-500 font-bold text-lg' : (total === 20 ? 'text-[#ffd700] font-bold text-lg' : ''))}">${resultText}</span>`,
                                scene_description: "",
                                timestamp: new Date().toISOString()
                            };
                            setInteractions(prev => [...prev, newInteraction]);
                        }}
                    />
                )}

                {/* Combat Overlay - Moved outside Input Area */}
                 {combatMode && <CombatOverlay enemies={enemies} onAction={handleCombatAction} />}
 
                 {/* Input Area */}
                 <div className="bg-black/80 backdrop-blur-md border-t border-white/10 p-4 relative z-[999]">
                     <div className="max-w-4xl mx-auto relative flex gap-2 items-end">
                         <textarea
                             value={input}
                             onChange={(e) => setInput(e.target.value)}
                             onKeyDown={(e) => {
                                 if (e.key === 'Enter' && !e.shiftKey) {
                                     e.preventDefault();
                                     handleSend();
                                 }
                             }}
                             placeholder={isListening ? "Ouvindo sua voz..." : "Descreva sua ação..."}
                             className={`w-full bg-[#1a1a1a] text-gray-200 rounded-xl px-4 py-3 pr-12 resize-none focus:outline-none focus:ring-2 focus:ring-[#ffd700]/50 border border-white/10 shadow-inner custom-scrollbar transition-all ${isListening ? 'ring-2 ring-red-500/50 bg-red-900/10' : ''}`}
                             rows={1}
                             style={{ minHeight: '52px', maxHeight: '120px' }}
                         />
 
                         <button
                             onClick={toggleListening}
                             className={`absolute right-16 bottom-2 p-2 rounded-lg transition-colors ${isListening ? 'text-red-500 animate-pulse' : 'text-gray-400 hover:text-white'}`}
                             title="Falar (Voz)"
                         >
                             {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                         </button>
 
                         <button
                             onClick={handleRollDice}
                             disabled={loading}
                             className={`absolute right-28 bottom-2 p-2 rounded-lg transition-colors text-gray-400 hover:text-[#ffd700] hover:bg-[#ffd700]/10`}
                             title="Rolagem Rápida"
                         >
                             <Dices size={20} />
                         </button>
 
                         <button
                             onClick={() => handleSend()}
                             disabled={loading || (!input.trim() && !isListening)}
                             className="bg-[#ffd700] hover:bg-[#ffe033] text-black p-3 rounded-xl transition-all hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed shadow-lg"
                         >
                             {loading ? <Loader2 className="animate-spin" size={24} /> : <Send size={24} />}
                         </button>
                     </div>
                     <div className="max-w-4xl mx-auto mt-2 text-center text-xs text-gray-500 font-mono">
                         {campaign?.system} i9Builde Sistem • v1.1.0
                     </div>
                 </div>
             </main>
        </div>
    );
};

export default App;