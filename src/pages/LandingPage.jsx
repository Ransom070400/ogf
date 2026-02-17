import { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useWallet } from '@/context/WalletContext';
import { Icon } from '@/components/ui/Icons';
import Button from '@/components/ui/Button';

const fadeUp = (delay = 0) => ({
  initial: { opacity: 0, y: 24 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.7, delay, ease: [0.22, 1, 0.36, 1] },
});

const features = [
  { icon: 'forms', title: 'Visual Builder', desc: 'Drag fields, set validation, preview live. As intuitive as it gets.' },
  { icon: 'wallet', title: 'Wallet-Native', desc: 'No emails, no passwords. Your wallet is your identity.' },
  { icon: 'link', title: '0G Storage', desc: 'Forms and responses uploaded to the 0G decentralized storage network.' },
  { icon: 'chart', title: 'Live Analytics', desc: 'Track responses in real-time with built-in analytics dashboards.' },
  { icon: 'eye', title: 'Share by Hash', desc: 'Share forms via permanent root hash links. Anyone can fill them out.' },
  { icon: 'sparkle', title: 'Pay Only Gas', desc: 'No subscriptions. Only A0GI gas for on-chain storage.' },
];

function FloatingFormPreview() {
  return (
    <motion.div {...fadeUp(0.5)} className="relative w-full max-w-lg mx-auto">
      <div className="absolute -inset-8 rounded-3xl opacity-40" style={{ background: 'radial-gradient(ellipse, rgba(0,255,209,0.08), transparent 70%)' }} />
      <div className="relative glass-strong rounded-2xl p-6 shine-border" style={{ background: 'rgba(17,17,19,0.9)' }}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-9 h-9 rounded-xl bg-accent/10 flex items-center justify-center text-accent"><Icon name="forms" size={18} /></div>
          <div>
            <div className="text-sm font-display font-semibold text-txt-1">Community Survey</div>
            <div className="text-xs text-txt-3">3 questions · <span className="text-accent">on-chain</span></div>
          </div>
        </div>
        {['What\'s your name?', 'Rate your experience', 'Any feedback?'].map((q, i) => (
          <motion.div key={q} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.8 + i * 0.15 }} className="mb-3 last:mb-0">
            <div className="text-xs text-txt-2 mb-1.5 font-medium">{q}</div>
            <div className="h-9 rounded-lg border border-stroke bg-surface-2/50" />
          </motion.div>
        ))}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 1.4 }} className="mt-5 flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-accent" />
            <span className="text-[10px] text-txt-4">Stored on 0G</span>
          </div>
          <div className="px-4 py-2 rounded-lg bg-accent/15 text-accent text-xs font-semibold">Submit</div>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function LandingPage() {
  const { connect, isConnected, isConnecting } = useWallet();
  const navigate = useNavigate();
  const [rootHash, setRootHash] = useState('');

  const handleCTA = () => {
    if (isConnected) navigate('/dashboard');
    else connect();
  };

  const handleLoadForm = () => {
    if (rootHash.trim()) navigate(`/form/${rootHash.trim()}`);
  };

  return (
    <div className="min-h-screen bg-surface-0 relative overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-60" />
      <div className="absolute inset-0 bg-radial-top" />
      <div className="absolute inset-0 noise" />

      {/* ── HERO ── */}
      <section className="relative pt-32 pb-20 px-6">
        <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-16 items-center">
          <div>
            <motion.div {...fadeUp(0.1)} className="inline-flex items-center gap-2 glass rounded-full px-4 py-1.5 mb-8">
              <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
              <span className="text-xs text-txt-2 font-medium">Built on 0G Network</span>
            </motion.div>
            <motion.h1 {...fadeUp(0.2)} className="font-display text-5xl md:text-6xl lg:text-7xl font-extrabold tracking-tighter leading-[0.95] mb-6">
              <span className="text-txt-1">Forms,</span><br />
              <span className="text-gradient">decentralized.</span>
            </motion.h1>
            <motion.p {...fadeUp(0.3)} className="text-lg text-txt-2 max-w-md leading-relaxed mb-10 font-body">
              Create beautiful forms. Store on 0G. Share via root hash. No sign-ups, no middlemen. Your data, your rules.
            </motion.p>
            <motion.div {...fadeUp(0.4)} className="flex items-center gap-4 flex-wrap">
              <Button size="lg" onClick={handleCTA} loading={isConnecting} icon={isConnected ? <Icon name="plus" size={18} /> : <Icon name="wallet" size={18} />}>
                {isConnected ? 'Create a Form' : 'Connect & Start'}
              </Button>
              <Button variant="secondary" size="lg" onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })}>
                Learn More
              </Button>
            </motion.div>
            <motion.div {...fadeUp(0.5)} className="mt-10 flex items-center gap-6 text-txt-3 text-xs">
              <span className="flex items-center gap-1.5"><Icon name="check" size={14} className="text-accent" /> No sign-up</span>
              <span className="flex items-center gap-1.5"><Icon name="check" size={14} className="text-accent" /> On-chain storage</span>
              <span className="flex items-center gap-1.5"><Icon name="check" size={14} className="text-accent" /> Root hash sharing</span>
            </motion.div>
          </div>
          <FloatingFormPreview />
        </div>
      </section>

      {/* ── LOAD FORM BY HASH ── */}
      <section className="relative py-12 px-6 border-t border-stroke">
        <div className="max-w-xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-6">
            <h2 className="font-display text-xl font-bold text-txt-1 mb-2">Have a root hash?</h2>
            <p className="text-sm text-txt-3">Paste a 0G Storage root hash to load any published form.</p>
          </motion.div>
          <div className="glass rounded-2xl p-4 flex items-center gap-3">
            <Icon name="link" size={16} className="text-txt-3 shrink-0" />
            <input
              value={rootHash}
              onChange={(e) => setRootHash(e.target.value)}
              placeholder="0x... (paste root hash)"
              className="flex-1 bg-transparent text-sm text-txt-1 placeholder:text-txt-4 font-mono"
              onKeyDown={(e) => e.key === 'Enter' && handleLoadForm()}
            />
            <Button size="sm" onClick={handleLoadForm} disabled={!rootHash.trim()} icon={<Icon name="eye" size={14} />}>
              Load
            </Button>
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="relative py-20 px-6 border-t border-stroke">
        <div className="max-w-4xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-14">
            <h2 className="font-display text-3xl font-bold tracking-tight text-txt-1 mb-3">How it works</h2>
          </motion.div>
          <div className="grid sm:grid-cols-3 gap-8">
            {[
              { step: '01', title: 'Build', desc: 'Create your form with 10 field types. Set required fields, add options, preview live.' },
              { step: '02', title: 'Publish to 0G', desc: 'One click uploads your form to 0G Storage. You get a permanent root hash as the form ID.' },
              { step: '03', title: 'Share & Collect', desc: 'Share the link. Responses are stored on-chain when the respondent has a wallet connected.' },
            ].map((item, i) => (
              <motion.div key={item.step} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.1 }} className="text-center">
                <div className="font-display text-5xl font-bold text-accent/15 mb-3">{item.step}</div>
                <h3 className="font-display font-semibold text-txt-1 text-sm mb-2">{item.title}</h3>
                <p className="text-txt-3 text-sm leading-relaxed">{item.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section id="features" className="relative py-24 px-6 border-t border-stroke">
        <div className="max-w-5xl mx-auto">
          <motion.div initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} className="text-center mb-16">
            <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-txt-1 mb-4">
              Everything you need.<br /><span className="text-txt-3">Nothing you don't.</span>
            </h2>
          </motion.div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {features.map((f, i) => (
              <motion.div key={f.title} initial={{ opacity: 0, y: 16 }} whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }} transition={{ delay: i * 0.08, duration: 0.5 }}
                className="glass rounded-2xl p-6 group hover:border-accent-border transition-all duration-300">
                <div className="w-10 h-10 rounded-xl bg-accent/8 flex items-center justify-center text-accent mb-4 group-hover:bg-accent/15 transition-colors">
                  <Icon name={f.icon} size={20} />
                </div>
                <h3 className="font-display font-semibold text-txt-1 text-sm mb-2">{f.title}</h3>
                <p className="text-txt-3 text-sm leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="relative py-24 px-6 border-t border-stroke">
        <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="max-w-xl mx-auto text-center">
          <h2 className="font-display text-3xl md:text-4xl font-bold tracking-tight text-txt-1 mb-5">Ready to go decentralized?</h2>
          <p className="text-txt-2 mb-10 text-lg">Connect your wallet and create your first form in under a minute.</p>
          <Button size="lg" onClick={handleCTA} loading={isConnecting} icon={<Icon name="sparkle" size={18} />}>
            {isConnected ? 'Go to Dashboard' : 'Get Started'}
          </Button>
        </motion.div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="border-t border-stroke py-8 px-6">
        <div className="max-w-6xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-txt-3 text-xs">
            <div className="w-5 h-5 rounded-md bg-accent/10 flex items-center justify-center">
              <span className="text-accent font-display font-bold text-[9px]">0G</span>
            </div>
            <span>0G Forms &middot; Decentralized forms on 0G Network</span>
          </div>
          <div className="flex items-center gap-1.5 text-txt-4 text-xs">
            <span className="w-1.5 h-1.5 rounded-full bg-success" />
            0G Newton Testnet
          </div>
        </div>
      </footer>
    </div>
  );
}
