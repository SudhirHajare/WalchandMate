import { Video, Zap, Shield, ArrowRight } from 'lucide-react';

function HomePage({ onStartChat }) {
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden px-4">
      {/* Background Orbs */}
      <div className="orb w-[500px] h-[500px] bg-brand-600 top-[-10%] left-[-10%] animate-float" />
      <div className="orb w-[400px] h-[400px] bg-pink-600 bottom-[-10%] right-[-10%] animate-float-delay" />
      <div className="orb w-[300px] h-[300px] bg-brand-500 top-[40%] right-[20%] animate-pulse-slow" />

      {/* Main Content */}
      <div className="relative z-10 text-center max-w-4xl mx-auto animate-fade-in">
        {/* Logo */}
        <div className="mb-6 animate-slide-up">
          <div className="inline-flex items-center gap-3 glass px-6 py-3 rounded-full mb-8">
            <div className="w-3 h-3 rounded-full bg-green-400 animate-pulse" />
            <span className="text-sm text-surface-200 font-medium tracking-wide">LIVE NOW — Connect Instantly</span>
          </div>
        </div>

        <h1 className="text-6xl sm:text-7xl md:text-8xl font-black mb-6 tracking-tight animate-slide-up">
          <span className="gradient-text">Walchand</span>
          <span className="text-white">Mate</span>
        </h1>

        <p className="text-lg sm:text-xl text-surface-200/80 mb-12 max-w-2xl mx-auto leading-relaxed animate-slide-up" style={{ animationDelay: '0.1s' }}>
          Meet strangers face-to-face with one click. Random video chat, 
          zero sign-ups, pure connections.
        </p>

        {/* Start Button */}
        <div className="animate-slide-up" style={{ animationDelay: '0.2s' }}>
          <button
            id="start-chat-btn"
            onClick={onStartChat}
            className="group btn-primary text-lg sm:text-xl flex items-center gap-3 mx-auto"
          >
            <Video className="w-6 h-6" />
            Start Chat
            <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
          </button>
        </div>
      </div>

      {/* Feature Cards */}
      <div className="relative z-10 grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mt-20 max-w-4xl mx-auto w-full px-4 animate-slide-up" style={{ animationDelay: '0.4s' }}>
        <FeatureCard
          icon={<Zap className="w-6 h-6 text-yellow-400" />}
          title="Instant Matching"
          description="Get paired with a random stranger in seconds"
        />
        <FeatureCard
          icon={<Video className="w-6 h-6 text-brand-400" />}
          title="HD Video Chat"
          description="Crystal clear video with WebRTC technology"
        />
        <FeatureCard
          icon={<Shield className="w-6 h-6 text-emerald-400" />}
          title="100% Anonymous"
          description="No sign-ups, no profiles, just real connections"
        />
      </div>

      {/* Footer */}
      <div className="relative z-10 mt-16 mb-8 text-center">
        <p className="text-sm text-surface-200/40">
          Built with WebRTC & Socket.IO • No data stored
        </p>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description }) {
  return (
    <div className="glass rounded-2xl p-6 transition-all duration-300 hover:scale-[1.03] hover:border-brand-400/30 group cursor-default">
      <div className="w-12 h-12 rounded-xl bg-brand-900/50 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
        {icon}
      </div>
      <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
      <p className="text-sm text-surface-200/60 leading-relaxed">{description}</p>
    </div>
  );
}

export default HomePage;
