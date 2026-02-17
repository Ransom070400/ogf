import { Link, useLocation } from 'react-router-dom';
import { useWallet } from '@/context/WalletContext';
import { truncateAddress } from '@/utils/helpers';
import { Icon } from '@/components/ui/Icons';
import Button from '@/components/ui/Button';

export default function Navbar() {
  const { address, balance, isConnected, connect, disconnect, isConnecting, isCorrectChain } = useWallet();

  return (
    <nav className="fixed top-0 left-0 right-0 z-50" style={{ background: 'rgba(5,5,5,0.8)', backdropFilter: 'blur(20px)', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
      <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shine-border" style={{ background: 'rgba(0,255,209,0.08)' }}>
            <span className="font-display font-bold text-accent text-sm">0G</span>
          </div>
          <span className="font-display font-semibold text-txt-1 text-[15px] tracking-tight">Forms</span>
        </Link>

        <div className="flex items-center gap-3">
          {isConnected ? (
            <>
              <Link to="/dashboard">
                <Button variant="ghost" size="sm" icon={<Icon name="forms" size={15} />}>My Forms</Button>
              </Link>

              {/* Balance */}
              {balance !== null && (
                <div className="hidden sm:flex items-center gap-1.5 text-xs text-txt-3 font-mono px-2">
                  <span className="text-accent">{parseFloat(balance).toFixed(4)}</span>
                  <span className="text-txt-4">A0GI</span>
                </div>
              )}

              {/* Chain + Address */}
              <div className="glass rounded-xl px-3 py-2 flex items-center gap-2">
                <span className={`w-2 h-2 rounded-full ${isCorrectChain ? 'bg-success shadow-[0_0_8px_rgba(0,230,118,0.5)]' : 'bg-warn shadow-[0_0_8px_rgba(255,184,0,0.5)]'}`} />
                <span className="text-xs text-txt-2 font-mono font-medium">{truncateAddress(address)}</span>
              </div>

              {!isCorrectChain && (
                <span className="text-[10px] text-warn font-medium">Wrong chain</span>
              )}

              <button onClick={disconnect} className="text-txt-3 hover:text-danger transition-colors p-1.5" title="Disconnect">
                <Icon name="disconnect" size={16} />
              </button>
            </>
          ) : (
            <Button size="sm" onClick={connect} loading={isConnecting} icon={<Icon name="wallet" size={15} />}>
              Connect
            </Button>
          )}
        </div>
      </div>
    </nav>
  );
}
