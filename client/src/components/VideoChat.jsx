import { useState, useEffect, useRef, useCallback } from 'react';
import { io } from 'socket.io-client';
import { Wifi, WifiOff, Search, UserCheck } from 'lucide-react';
import Controls from './Controls';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || (import.meta.env.PROD ? window.location.origin : 'http://localhost:3001');
const ICE_SERVERS = {
  iceServers: [
    { urls: 'stun:stun.l.google.com:19302' },
    { urls: 'stun:stun1.l.google.com:19302' },
  ],
};

function VideoChat({ onLeave }) {
  const [status, setStatus] = useState('idle');
  const [isCameraOn, setIsCameraOn] = useState(true);
  const [isMicOn, setIsMicOn] = useState(true);
  const [error, setError] = useState(null);

  const socketRef = useRef(null);
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const iceCandidateQueueRef = useRef([]);
  const isInitiatorRef = useRef(false);
  const reconnectTimerRef = useRef(null);

  // Initialize media stream
  const initializeMedia = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' },
        audio: { echoCancellation: true, noiseSuppression: true },
      });
      localStreamRef.current = stream;
      if (localVideoRef.current) {
        localVideoRef.current.srcObject = stream;
      }
      return stream;
    } catch (err) {
      console.error('Failed to get media:', err);
      setError('Camera/microphone access denied. Please allow permissions and try again.');
      throw err;
    }
  }, []);

  // Create peer connection
  const createPeerConnection = useCallback(() => {
    const pc = new RTCPeerConnection(ICE_SERVERS);

    // Add local tracks
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => {
        pc.addTrack(track, localStreamRef.current);
      });
    }

    // Handle ICE candidates
    pc.onicecandidate = (event) => {
      if (event.candidate && socketRef.current) {
        socketRef.current.emit('ice-candidate', { candidate: event.candidate });
      }
    };

    // Handle remote stream
    pc.ontrack = (event) => {
      if (remoteVideoRef.current && event.streams[0]) {
        remoteVideoRef.current.srcObject = event.streams[0];
      }
    };

    // Connection state changes
    pc.onconnectionstatechange = () => {
      console.log('Connection state:', pc.connectionState);
      if (pc.connectionState === 'connected') {
        setStatus('connected');
      }
    };

    pc.oniceconnectionstatechange = () => {
      console.log('ICE state:', pc.iceConnectionState);
      if (pc.iceConnectionState === 'failed') {
        pc.restartIce();
      }
    };

    peerConnectionRef.current = pc;
    return pc;
  }, []);

  // Close peer connection
  const closePeerConnection = useCallback(() => {
    if (peerConnectionRef.current) {
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = null;
    }
    iceCandidateQueueRef.current = [];
  }, []);

  // Process queued ICE candidates
  const processIceCandidateQueue = useCallback(async () => {
    const pc = peerConnectionRef.current;
    if (!pc || !pc.remoteDescription) return;
    
    while (iceCandidateQueueRef.current.length > 0) {
      const candidate = iceCandidateQueueRef.current.shift();
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch (err) {
        console.error('Error adding queued ICE candidate:', err);
      }
    }
  }, []);

  // Handle matched event
  const handleMatched = useCallback(async (data) => {
    console.log('Matched!', data);
    isInitiatorRef.current = data.initiator;
    setStatus('connected');

    const pc = createPeerConnection();

    if (data.initiator) {
      try {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socketRef.current.emit('offer', { offer });
      } catch (err) {
        console.error('Error creating offer:', err);
      }
    }
  }, [createPeerConnection]);

  // Handle offer
  const handleOffer = useCallback(async (data) => {
    console.log('Received offer');
    let pc = peerConnectionRef.current;
    if (!pc) {
      pc = createPeerConnection();
    }

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(data.offer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socketRef.current.emit('answer', { answer });
      await processIceCandidateQueue();
    } catch (err) {
      console.error('Error handling offer:', err);
    }
  }, [createPeerConnection, processIceCandidateQueue]);

  // Handle answer
  const handleAnswer = useCallback(async (data) => {
    console.log('Received answer');
    const pc = peerConnectionRef.current;
    if (!pc) return;

    try {
      await pc.setRemoteDescription(new RTCSessionDescription(data.answer));
      await processIceCandidateQueue();
    } catch (err) {
      console.error('Error handling answer:', err);
    }
  }, [processIceCandidateQueue]);

  // Handle ICE candidate
  const handleIceCandidate = useCallback(async (data) => {
    const pc = peerConnectionRef.current;
    if (!pc) return;

    if (pc.remoteDescription) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(data.candidate));
      } catch (err) {
        console.error('Error adding ICE candidate:', err);
      }
    } else {
      iceCandidateQueueRef.current.push(data.candidate);
    }
  }, []);

  // Handle partner disconnected
  const handlePartnerDisconnected = useCallback(() => {
    console.log('Partner disconnected');
    closePeerConnection();
    setStatus('searching');

    // Auto reconnect after delay
    reconnectTimerRef.current = setTimeout(() => {
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit('join-queue');
      }
    }, 1500);
  }, [closePeerConnection]);

  // Next partner
  const handleNext = useCallback(() => {
    closePeerConnection();
    setStatus('searching');
    if (socketRef.current) {
      socketRef.current.emit('next');
    }
  }, [closePeerConnection]);

  // Leave chat
  const handleLeave = useCallback(() => {
    closePeerConnection();
    if (socketRef.current) {
      socketRef.current.emit('leave');
      socketRef.current.disconnect();
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (reconnectTimerRef.current) {
      clearTimeout(reconnectTimerRef.current);
    }
    onLeave();
  }, [closePeerConnection, onLeave]);

  // Toggle camera
  const toggleCamera = useCallback(() => {
    if (localStreamRef.current) {
      const videoTrack = localStreamRef.current.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.enabled = !videoTrack.enabled;
        setIsCameraOn(videoTrack.enabled);
      }
    }
  }, []);

  // Toggle mic
  const toggleMic = useCallback(() => {
    if (localStreamRef.current) {
      const audioTrack = localStreamRef.current.getAudioTracks()[0];
      if (audioTrack) {
        audioTrack.enabled = !audioTrack.enabled;
        setIsMicOn(audioTrack.enabled);
      }
    }
  }, []);

  // Initialize everything on mount
  useEffect(() => {
    let mounted = true;

    async function init() {
      try {
        await initializeMedia();
        if (!mounted) return;

        // Connect socket
        const socket = io(SOCKET_URL, {
          transports: ['websocket', 'polling'],
        });
        socketRef.current = socket;

        socket.on('connect', () => {
          console.log('Socket connected:', socket.id);
          setStatus('searching');
          socket.emit('join-queue');
        });

        socket.on('waiting', () => {
          setStatus('searching');
        });

        socket.on('matched', handleMatched);
        socket.on('offer', handleOffer);
        socket.on('answer', handleAnswer);
        socket.on('ice-candidate', handleIceCandidate);
        socket.on('partner-disconnected', handlePartnerDisconnected);

        socket.on('connect_error', (err) => {
          console.error('Socket connection error:', err);
          setError('Connection error. Please check if the server is running.');
        });

        socket.on('disconnect', (reason) => {
          console.log('Socket disconnected:', reason);
          if (reason === 'io server disconnect') {
            socket.connect();
          }
        });
      } catch (err) {
        console.error('Init error:', err);
      }
    }

    init();

    // Cleanup on unmount
    return () => {
      mounted = false;
      if (reconnectTimerRef.current) {
        clearTimeout(reconnectTimerRef.current);
      }
      if (peerConnectionRef.current) {
        peerConnectionRef.current.close();
      }
      if (socketRef.current) {
        socketRef.current.emit('leave');
        socketRef.current.disconnect();
      }
      if (localStreamRef.current) {
        localStreamRef.current.getTracks().forEach((track) => track.stop());
      }
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Error screen
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-surface-950 px-4">
        <div className="glass rounded-2xl p-8 max-w-md text-center animate-scale-in">
          <div className="w-16 h-16 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-4">
            <WifiOff className="w-8 h-8 text-red-400" />
          </div>
          <h2 className="text-xl font-semibold text-white mb-2">Connection Error</h2>
          <p className="text-surface-200/60 mb-6">{error}</p>
          <button
            onClick={onLeave}
            className="btn-primary text-sm px-6 py-3"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface-950 relative">
      {/* Status Bar */}
      <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
        <div className="glass-strong rounded-full px-5 py-2.5 flex items-center gap-2.5">
          {status === 'connected' ? (
            <>
              <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-sm font-medium text-emerald-300 flex items-center gap-1.5">
                <UserCheck className="w-4 h-4" />
                Connected
              </span>
            </>
          ) : status === 'searching' ? (
            <>
              <div className="w-2.5 h-2.5 rounded-full bg-yellow-400 animate-pulse" />
              <span className="text-sm font-medium text-yellow-300 flex items-center gap-1.5">
                <Search className="w-4 h-4" />
                Searching...
              </span>
            </>
          ) : (
            <>
              <div className="w-2.5 h-2.5 rounded-full bg-surface-200/40" />
              <span className="text-sm font-medium text-surface-200/60 flex items-center gap-1.5">
                <Wifi className="w-4 h-4" />
                Connecting...
              </span>
            </>
          )}
        </div>
      </div>

      {/* Video Area */}
      <div className="h-screen w-full flex items-center justify-center p-4 pb-28">
        <div className="relative w-full h-full max-w-7xl mx-auto flex flex-col lg:flex-row gap-4">
          {/* Remote Video */}
          <div className="relative flex-1 video-container rounded-2xl overflow-hidden border border-surface-200/5">
            <video
              ref={remoteVideoRef}
              autoPlay
              playsInline
              className="w-full h-full object-cover"
            />

            {/* Searching Overlay */}
            {status !== 'connected' && (
              <div className="absolute inset-0 flex flex-col items-center justify-center bg-surface-900/90 backdrop-blur-sm">
                <div className="text-center animate-fade-in">
                  {/* Animated rings */}
                  <div className="relative w-24 h-24 mx-auto mb-8">
                    <div className="absolute inset-0 rounded-full border-2 border-brand-400/30 animate-ping" />
                    <div className="absolute inset-2 rounded-full border-2 border-brand-400/20 animate-ping" style={{ animationDelay: '0.5s' }} />
                    <div className="absolute inset-4 rounded-full border-2 border-brand-400/10 animate-ping" style={{ animationDelay: '1s' }} />
                    <div className="absolute inset-0 rounded-full bg-brand-600/20 flex items-center justify-center">
                      <Search className="w-8 h-8 text-brand-300" />
                    </div>
                  </div>

                  <h3 className="text-xl font-semibold text-white mb-2">
                    Searching for partner
                  </h3>
                  <div className="flex items-center justify-center gap-1">
                    <span className="searching-dot w-2 h-2 rounded-full bg-brand-400" />
                    <span className="searching-dot w-2 h-2 rounded-full bg-brand-400" />
                    <span className="searching-dot w-2 h-2 rounded-full bg-brand-400" />
                  </div>
                  <p className="text-sm text-surface-200/50 mt-4">
                    You'll be connected with someone soon
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Local Video (PIP) */}
          <div className="absolute bottom-24 right-6 lg:bottom-6 lg:right-6 z-40 animate-scale-in">
            <div className="video-container w-40 h-28 sm:w-52 sm:h-36 rounded-xl border-2 border-brand-500/30 shadow-2xl shadow-brand-500/10 overflow-hidden">
              <video
                ref={localVideoRef}
                autoPlay
                playsInline
                muted
                className="w-full h-full object-cover mirror"
                style={{ transform: 'scaleX(-1)' }}
              />
              {!isCameraOn && (
                <div className="absolute inset-0 bg-surface-900 flex items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-surface-800 flex items-center justify-center">
                    <span className="text-2xl">👤</span>
                  </div>
                </div>
              )}
              <div className="absolute bottom-1.5 left-1.5 glass rounded-md px-2 py-0.5">
                <span className="text-xs text-surface-200/80">You</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      <Controls
        isCameraOn={isCameraOn}
        isMicOn={isMicOn}
        onToggleCamera={toggleCamera}
        onToggleMic={toggleMic}
        onNext={handleNext}
        onLeave={handleLeave}
        isConnected={status === 'connected'}
      />
    </div>
  );
}

export default VideoChat;
