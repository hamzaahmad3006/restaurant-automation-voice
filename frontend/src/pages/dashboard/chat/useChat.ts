import { useState, useEffect, useCallback, useRef } from 'react';
import axios from 'axios';
import { Message, ChatState } from '../../../../types';



export const useChat = (sessionId: string) => {
    const [state, setState] = useState<ChatState>({
        messages: [],
        session_id: sessionId,
        is_loading: false,
        order_items: []
    });

    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:8000';
    const [isRecording, setIsRecording] = useState<boolean>(false);
    const greetedRef = useRef(false);

    const playVoice = useCallback(async (text: string) => {
        if (!text.trim()) return;

        try {
            const response = await axios.post(
                `${apiUrl}/api/voice`,
                { text },
                { responseType: 'blob' }
            );
            const audioUrl = URL.createObjectURL(response.data);
            const audio = new Audio(audioUrl);
            const durationMs = await new Promise<number | null>((resolve) => {
                audio.addEventListener('loadedmetadata', () => {
                    if (Number.isFinite(audio.duration)) {
                        resolve(audio.duration * 1000);
                    } else {
                        resolve(null);
                    }
                }, { once: true });
                audio.addEventListener('error', () => resolve(null), { once: true });
            });
            await audio.play().catch(e => {
                console.warn("Audio autoplay blocked or failed:", e);
                throw e;
            });
            audio.onended = () => URL.revokeObjectURL(audioUrl);
            return durationMs;
        } catch (error) {
            console.warn('Voice playback error:', error);
            return null;
        }
    }, [apiUrl]);

    const sendMessage = useCallback(async (content: string, isAutoGreeting: boolean = false) => {
        if (!content.trim()) return;

        if (!isAutoGreeting) {
            const userMsg: Message = {
                id: Date.now().toString(),
                role: 'user',
                content,
                timestamp: new Date().toISOString()
            };

            setState((prev: ChatState) => ({
                ...prev,
                messages: [...prev.messages, userMsg],
                is_loading: true
            }));
        } else {
            setState((prev: ChatState) => ({ ...prev, is_loading: true }));
        }

        try {
            const response = await axios.post(`${apiUrl}/api/chat`, {
                message: content,
                session_id: sessionId
            });

            const assistantMsg: Message = {
                id: (Date.now() + 1).toString(),
                role: 'assistant',
                content: response.data.response,
                audio_url: response.data.audio_url,
                timestamp: new Date().toISOString()
            };
            const durationMs = await playVoice(assistantMsg.content);
            if (durationMs) {
                assistantMsg.typing_duration_ms = durationMs;
            }
            setState((prev: ChatState) => ({
                ...prev,
                messages: [...prev.messages, assistantMsg],
                is_loading: false,
                order_items: response.data.order_items || []
            }));
        } catch (error) {
            console.error('Chat error:', error);
            setState((prev: ChatState) => ({ ...prev, is_loading: false }));
        }
    }, [apiUrl, playVoice, sessionId]);


    useEffect(() => {
        if (greetedRef.current) return;
        greetedRef.current = true;
        sendMessage("Hello! Please greet me and ask how you can help.", true);
    }, [sendMessage]);

    const startStreaming = async () => {
        if (!('webkitSpeechRecognition' in window)) {
            alert("Speech recognition is not supported in this browser. Please use Chrome or Edge.");
            return;
        }

        try {
            await navigator.mediaDevices.getUserMedia({ audio: true });

            const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition;
            if (!SpeechRecognitionAPI) {
                alert('Speech Recognition is not supported in this browser.');
                return;
            }
            const recognition = new SpeechRecognitionAPI();
            recognition.continuous = false;
            recognition.interimResults = false;
            recognition.lang = 'en-US';

            recognition.onstart = () => setIsRecording(true);
            recognition.onend = () => setIsRecording(false);
            recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
                console.error("Speech Recognition Error:", event.error);
                setIsRecording(false);
                if (event.error === 'not-allowed') {
                    alert("Microphone permission blocked. Please enable it in your browser settings.");
                }
            };

            recognition.onresult = (event: SpeechRecognitionEvent) => {
                const transcript = event.results[0][0].transcript;
                if (transcript) {
                    sendMessage(transcript);
                }
            };

            recognition.start();
        } catch (error) {
            console.error("Microphone access error:", error);
            alert("Could not access microphone. Please ensure you have given permission.");
            setIsRecording(false);
        }
    };

    return { state, sendMessage, isRecording, startStreaming };
};
