import { Camera, CameraOff, Mic, MicOff, SkipForward, PhoneOff } from 'lucide-react';

function Controls({ isCameraOn, isMicOn, onToggleCamera, onToggleMic, onNext, onLeave, isConnected }) {
  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-slide-up">
      <div className="glass-strong rounded-2xl px-4 sm:px-6 py-3 sm:py-4 flex items-center gap-2 sm:gap-3">
        {/* Camera Toggle */}
        <ControlButton
          id="toggle-camera-btn"
          onClick={onToggleCamera}
          active={isCameraOn}
          icon={isCameraOn ? <Camera className="w-5 h-5" /> : <CameraOff className="w-5 h-5" />}
          label={isCameraOn ? 'Camera On' : 'Camera Off'}
        />

        {/* Mic Toggle */}
        <ControlButton
          id="toggle-mic-btn"
          onClick={onToggleMic}
          active={isMicOn}
          icon={isMicOn ? <Mic className="w-5 h-5" /> : <MicOff className="w-5 h-5" />}
          label={isMicOn ? 'Mic On' : 'Mic Off'}
        />

        {/* Divider */}
        <div className="w-px h-8 bg-surface-200/10 mx-1" />

        {/* Next */}
        <ControlButton
          id="next-btn"
          onClick={onNext}
          active={true}
          icon={<SkipForward className="w-5 h-5" />}
          label="Next"
          className="bg-brand-600/20 hover:bg-brand-600/40 text-brand-300"
        />

        {/* Leave */}
        <ControlButton
          id="leave-btn"
          onClick={onLeave}
          active={false}
          icon={<PhoneOff className="w-5 h-5" />}
          label="Leave"
          className="!bg-red-500/20 hover:!bg-red-500/40 !text-red-400 !border-red-500/20"
          isDestructive
        />
      </div>
    </div>
  );
}

function ControlButton({ id, onClick, active, icon, label, className = '', isDestructive = false }) {
  const baseClasses = active
    ? 'bg-surface-700/50 hover:bg-surface-700/80 text-white border-surface-200/10'
    : 'bg-surface-800/50 hover:bg-surface-700/50 text-surface-200/60 border-surface-200/5';

  return (
    <button
      id={id}
      onClick={onClick}
      title={label}
      className={`
        relative w-12 h-12 sm:w-14 sm:h-14 rounded-xl border
        flex items-center justify-center
        transition-all duration-200 active:scale-90
        ${isDestructive ? '' : baseClasses}
        ${className}
      `}
    >
      {icon}
    </button>
  );
}

export default Controls;
