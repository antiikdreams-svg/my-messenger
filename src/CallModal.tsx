import { useEffect, useRef, useState } from 'react';
import { Phone, PhoneOff, Mic, MicOff } from 'lucide-react';
import { Socket } from 'socket.io-client';

interface Props {
  socket: Socket;
  myUsername: string;
  peerName: string;
  peerUsername: string;
  isIncoming: boolean;
  incomingOffer?: RTCSessionDescriptionInit;
  onClose: () => void;
}

export default function CallModal({ socket, myUsername, peerName, peerUsername, isIncoming, incomingOffer, onClose }: Props) {
  const [status, setStatus] = useState(isIncoming ? 'Входящий звонок...' : 'Вызов...');
  const [muted, setMuted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const remoteAudioRef = useRef<HTMLAudioElement>(null);

  const createPC = async () => {
    const pc = new RTCPeerConnection({ iceServers: [{ urls: 'stun:://google.com' }] });
    pcRef.current = pc;
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    streamRef.current = stream;
    stream.getTracks().forEach((t) => pc.addTrack(t, stream));
    pc.ontrack = (e) => { if (remoteAudioRef.current) remoteAudioRef.current.srcObject = e.streams[0]; };
    pc.onicecandidate = (e) => { if (e.candidate) socket.emit('ice_candidate', { toUsername: peerUsername, candidate: e.candidate }); };
    return pc;
  };
  useEffect(() => {
    let timer: number;
    if (status === 'Разговор') timer = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(timer);
  }, [status]);

  useEffect(() => {
    if (!isIncoming) {
      (async () => {
        try {
          const pc = await createPC();
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          socket.emit('call_user', { toUsername: peerUsername, fromUsername: myUsername, fromName: peerName, offer });
        } catch { alert('Нет доступа к микрофону для звонка!'); onClose(); }
      })();
    }

    socket.on('call_answered', async ({ answer }) => {
      if (pcRef.current) { await pcRef.current.setRemoteDescription(new RTCSessionDescription(answer)); setStatus('Разговор'); }
    });
    socket.on('ice_candidate', async ({ candidate }) => {
      if (pcRef.current && candidate) await pcRef.current.addIceCandidate(new RTCIceCandidate(candidate));
    });
    socket.on('call_ended', () => cleanup());

    return () => { socket.off('call_answered'); socket.off('ice_candidate'); socket.off('call_ended'); };
  }, []);

  const acceptCall = async () => {
    if (!incomingOffer) return;
    try {
      const pc = await createPC();
      await pc.setRemoteDescription(new RTCSessionDescription(incomingOffer));
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);
      socket.emit('answer_call', { toUsername: peerUsername, answer });
      setStatus('Разговор');
    } catch { alert('Разреши микрофон для приёма звонка!'); cleanup(); }
  };

  const cleanup = () => {
    streamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();
    onClose();
  };

  const hangUp = () => { socket.emit('end_call', { toUsername: peerUsername }); cleanup(); };
  const toggleMute = () => {
    streamRef.current?.getAudioTracks().forEach((t) => (t.enabled = muted));
    setMuted(!muted);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.75)', zIndex: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'sans-serif' }}>
      <div style={{ width: '320px', background: 'linear-gradient(160deg, #1F2C3A 0%, #0E1621 100%)', borderRadius: '24px', padding: '32px 24px', textAlign: 'center', color: '#fff', boxShadow: '0 12px 40px rgba(0,0,0,0.5)' }}>
        <audio ref={remoteAudioRef} autoPlay />
        <div style={{ width: '84px', height: '84px', borderRadius: '50%', background: 'linear-gradient(135deg, #3390EC, #A18CD1)', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '30px', fontWeight: 'bold' }}>
          {peerName.slice(0, 2).toUpperCase()}
        </div>
        <div style={{ fontSize: '20px', fontWeight: 700, marginBottom: '6px' }}>{peerName}</div>
        <div style={{ fontSize: '14px', color: '#64B5F6', marginBottom: '28px' }}>
          {status === 'Разговор' ? `${Math.floor(seconds / 60)}:${(seconds % 60).toString().padStart(2, '0')}` : status}
        </div>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '20px' }}>
          {isIncoming && status !== 'Разговор' && (
            <button onClick={acceptCall} style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#4FAE4E', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Phone size={24} color="#fff" /></button>
          )}
          {status === 'Разговор' && (
            <button onClick={toggleMute} style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: muted ? '#E56555' : 'rgba(255,255,255,0.15)', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{muted ? <MicOff size={22} color="#fff" /> : <Mic size={22} color="#fff" />}</button>
          )}
          <button onClick={hangUp} style={{ width: '56px', height: '56px', borderRadius: '50%', backgroundColor: '#E53935', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><PhoneOff size={24} color="#fff" /></button>
        </div>
      </div>
    </div>
  );
}
