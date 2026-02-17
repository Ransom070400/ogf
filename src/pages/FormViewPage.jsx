import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForms } from '@/context/FormContext';
import { useWallet } from '@/context/WalletContext';
import { useOGStorage } from '@/hooks/useOGStorage';
import { Icon } from '@/components/ui/Icons';
import Button from '@/components/ui/Button';
import { explorerTxUrl } from '@/config/og';
import toast from 'react-hot-toast';

/* ── FIELD RENDERERS ── */
function RatingInput({ value, onChange }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1.5">
      {[1, 2, 3, 4, 5].map((n) => (
        <button key={n} type="button" onMouseEnter={() => setHover(n)} onMouseLeave={() => setHover(0)} onClick={() => onChange(n)}
          className="transition-colors duration-150" style={{ color: n <= (hover || value) ? '#00FFD1' : 'rgba(255,255,255,0.15)' }}>
          <Icon name="star" size={28} />
        </button>
      ))}
    </div>
  );
}

function FormField({ field, value, onChange }) {
  const base = 'w-full bg-surface-3/80 rounded-xl px-4 py-3 text-sm text-txt-1 placeholder:text-txt-4 border border-stroke focus:border-accent/40 transition-colors font-body';

  switch (field.type) {
    case 'long_text':
      return <textarea rows={4} value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={field.placeholder || 'Type here...'} className={`${base} resize-none`} />;
    case 'rating':
      return <RatingInput value={value || 0} onChange={onChange} />;
    case 'multiple':
      return (
        <div className="space-y-2">
          {(field.options || []).map((opt, i) => (
            <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => onChange(opt)}>
              <span className={`w-5 h-5 rounded-full border-2 transition-all flex items-center justify-center ${value === opt ? 'border-accent bg-accent/15' : 'border-stroke group-hover:border-stroke-hover'}`}>
                {value === opt && <span className="w-2.5 h-2.5 rounded-full bg-accent" />}
              </span>
              <span className="text-sm text-txt-2 group-hover:text-txt-1 transition-colors">{opt}</span>
            </label>
          ))}
        </div>
      );
    case 'checkbox':
      return (
        <div className="space-y-2">
          {(field.options || []).map((opt, i) => {
            const checked = Array.isArray(value) && value.includes(opt);
            return (
              <label key={i} className="flex items-center gap-3 cursor-pointer group" onClick={() => {
                const arr = Array.isArray(value) ? [...value] : [];
                onChange(checked ? arr.filter((v) => v !== opt) : [...arr, opt]);
              }}>
                <span className={`w-5 h-5 rounded-md border-2 transition-all flex items-center justify-center ${checked ? 'border-accent bg-accent/15' : 'border-stroke group-hover:border-stroke-hover'}`}>
                  {checked && <Icon name="check" size={12} className="text-accent" />}
                </span>
                <span className="text-sm text-txt-2 group-hover:text-txt-1 transition-colors">{opt}</span>
              </label>
            );
          })}
        </div>
      );
    case 'dropdown':
      return (
        <select value={value || ''} onChange={(e) => onChange(e.target.value)} className={`${base} appearance-none cursor-pointer`}>
          <option value="" disabled>Select an option...</option>
          {(field.options || []).map((opt, i) => <option key={i} value={opt}>{opt}</option>)}
        </select>
      );
    default:
      return (
        <input
          type={field.type === 'email' ? 'email' : field.type === 'number' ? 'number' : field.type === 'date' ? 'date' : 'text'}
          value={value || ''} onChange={(e) => onChange(e.target.value)}
          placeholder={field.placeholder || placeholderFor(field.type)}
          className={base}
        />
      );
  }
}

function placeholderFor(type) {
  const map = { short_text: 'Type your answer...', email: 'email@example.com', number: '0', wallet: '0x...', date: '' };
  return map[type] || 'Type here...';
}

/* ── LOADING STATE ── */
function LoadingState() {
  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center">
        <div className="w-12 h-12 border-2 border-accent/20 border-t-accent rounded-full animate-spin mx-auto mb-5" />
        <p className="text-sm text-txt-2">Loading form from 0G Storage...</p>
        <p className="text-xs text-txt-4 mt-1">Fetching from decentralized network</p>
      </motion.div>
    </div>
  );
}

/* ── ERROR STATE ── */
function ErrorState({ error, hash }) {
  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center px-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center max-w-sm">
        <div className="w-16 h-16 rounded-2xl bg-danger/10 flex items-center justify-center mx-auto mb-5 text-danger">
          <Icon name="forms" size={28} />
        </div>
        <h2 className="font-display text-xl font-semibold text-txt-1 mb-2">Failed to load form</h2>
        <p className="text-sm text-txt-3 mb-3 leading-relaxed">{error}</p>
        {hash && (
          <p className="text-[10px] text-txt-4 font-mono break-all mb-6 bg-surface-3 rounded-lg p-3">{hash}</p>
        )}
        <Link to="/"><Button variant="secondary">Go Home</Button></Link>
      </motion.div>
    </div>
  );
}

/* ── SUCCESS STATE ── */
function SuccessState({ responseTx, onAnother }) {
  return (
    <div className="min-h-screen bg-surface-0 flex items-center justify-center px-6">
      <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-sm">
        <div className="w-16 h-16 rounded-2xl bg-accent/10 flex items-center justify-center mx-auto mb-5 text-accent">
          <Icon name="check" size={32} />
        </div>
        <h2 className="font-display text-2xl font-bold text-txt-1 mb-3">Thank you!</h2>
        <p className="text-sm text-txt-3 mb-4 leading-relaxed">
          Your response has been recorded.
        </p>

        {responseTx?.rootHash && (
          <div className="glass rounded-xl p-4 mb-6 text-left">
            <div className="text-[10px] text-txt-4 uppercase tracking-wider font-semibold mb-2">Stored on 0G</div>
            <p className="text-[10px] text-txt-3 font-mono break-all mb-2">{responseTx.rootHash}</p>
            {responseTx.txHash && (
              <a href={explorerTxUrl(responseTx.txHash)} target="_blank" rel="noopener noreferrer"
                className="text-[10px] text-accent hover:underline">View transaction on explorer →</a>
            )}
          </div>
        )}

        {!responseTx?.rootHash && (
          <div className="glass rounded-xl p-3 mb-6">
            <p className="text-xs text-txt-3 flex items-center gap-2 justify-center">
              <Icon name="check" size={14} className="text-accent" />
              Stored locally — connect wallet to save on-chain
            </p>
          </div>
        )}

        <div className="flex items-center justify-center gap-3">
          <Button variant="secondary" onClick={onAnother}>Submit Another</Button>
          <Link to="/"><Button variant="ghost">Home</Button></Link>
        </div>
      </motion.div>
    </div>
  );
}

/* ── MAIN FORM VIEW ── */
export default function FormViewPage() {
  const { id } = useParams();
  const { getForm, addRemoteForm, submitResponse, markResponseOnChain } = useForms();
  const { address, isConnected } = useWallet();
  const { upload, download, isDownloading, isUploading, uploadProgress, error: storageError } = useOGStorage();

  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [responseTx, setResponseTx] = useState(null);
  const [savingOnChain, setSavingOnChain] = useState(false);

  // Determine if ID looks like a 0G root hash (0x prefixed hex, 64+ chars)
  const isRootHash = id && id.startsWith('0x') && id.length >= 66;

  // Load the form
  useEffect(() => {
    let cancelled = false;

    async function loadForm() {
      setLoading(true);
      setLoadError(null);

      // 1. Try local store first
      const local = getForm(id);
      if (local) {
        setForm(local);
        setLoading(false);
        return;
      }

      // 2. If it looks like a root hash, fetch from 0G Storage
      if (isRootHash) {
        try {
          const data = await download(id);
          if (cancelled) return;

          if (data && data.title && data.fields) {
            // Add to local store so we don't re-fetch
            const loaded = addRemoteForm(data, id);
            setForm(loaded);
          } else {
            setLoadError('Invalid form data returned from 0G Storage.');
          }
        } catch (err) {
          if (!cancelled) {
            setLoadError(err.message || 'Failed to download from 0G Storage.');
          }
        }
      } else {
        setLoadError('Form not found.');
      }

      if (!cancelled) setLoading(false);
    }

    loadForm();
    return () => { cancelled = true; };
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  const updateAnswer = (fieldId, value) => {
    setAnswers((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async () => {
    if (!form) return;

    // Validate required fields
    const missing = form.fields.filter((f) => f.required && !answers[f.id]);
    if (missing.length > 0) {
      toast.error(`Please fill in: ${missing.map((f) => f.label || 'Untitled').join(', ')}`);
      return;
    }

    // Save response locally
    const entry = submitResponse(form.id, answers, address || null);

    // If wallet connected, store response on 0G Storage
    if (isConnected) {
      setSavingOnChain(true);
      const toastId = toast.loading('Saving response to 0G Storage...');

      const responsePayload = {
        formId: form.id,
        formRootHash: form.rootHash || null,
        responseId: entry.id,
        data: answers,
        submitter: address,
        submittedAt: entry.submittedAt,
      };

      const result = await upload(responsePayload);
      if (result) {
        markResponseOnChain(form.id, entry.id, { rootHash: result.rootHash, txHash: result.txHash });
        setResponseTx(result);
        toast.success('Response stored on 0G!', { id: toastId });
      } else {
        toast.error('On-chain storage failed, but response saved locally.', { id: toastId });
      }
      setSavingOnChain(false);
    }

    setSubmitted(true);
  };

  // Loading
  if (loading || isDownloading) return <LoadingState />;

  // Error
  if (loadError) return <ErrorState error={loadError} hash={isRootHash ? id : null} />;

  // Not found
  if (!form) {
    return (
      <div className="min-h-screen bg-surface-0 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 rounded-2xl bg-surface-3 flex items-center justify-center mx-auto mb-5 text-txt-3">
            <Icon name="forms" size={28} />
          </div>
          <h2 className="font-display text-xl font-semibold text-txt-1 mb-2">Form not found</h2>
          <Link to="/"><Button variant="secondary">Go Home</Button></Link>
        </div>
      </div>
    );
  }

  // Success
  if (submitted) {
    return <SuccessState responseTx={responseTx} onAnother={() => { setAnswers({}); setSubmitted(false); setResponseTx(null); }} />;
  }

  // ── Main form UI ──
  return (
    <div className="min-h-screen bg-surface-0 pt-24 pb-16 px-6">
      <div className="max-w-xl mx-auto">
        {/* Form header */}
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
          <div className="flex items-center gap-2 mb-6">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center text-accent">
              <Icon name="forms" size={16} />
            </div>
            <span className="text-xs text-txt-4 font-mono">0G Forms</span>
            {form.onChain && (
              <span className="inline-flex items-center gap-1 text-[10px] text-accent bg-accent/8 rounded-full px-2 py-0.5 ml-auto">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" /> Verified on-chain
              </span>
            )}
          </div>
          <h1 className="font-display text-3xl font-bold tracking-tight text-txt-1 mb-3">{form.title}</h1>
          {form.description && <p className="text-sm text-txt-2 leading-relaxed">{form.description}</p>}

          {/* On-chain metadata */}
          {form.rootHash && (
            <div className="mt-4 glass rounded-xl p-3 flex items-center gap-2">
              <Icon name="link" size={12} className="text-txt-4 shrink-0" />
              <span className="text-[10px] text-txt-3 font-mono truncate">{form.rootHash}</span>
              <span className="text-[10px] text-accent ml-auto shrink-0">0G Storage</span>
            </div>
          )}
        </motion.div>

        {/* Fields */}
        <div className="space-y-8">
          {form.fields.map((field, i) => (
            <motion.div key={field.id} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }}>
              <label className="block text-sm text-txt-1 font-medium mb-2.5 font-body">
                {field.label || 'Untitled'}
                {field.required && <span className="text-accent ml-1">*</span>}
              </label>
              <FormField field={field} value={answers[field.id]} onChange={(v) => updateAnswer(field.id, v)} />
            </motion.div>
          ))}
        </div>

        {/* Submit */}
        {form.fields.length > 0 && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-12">
            {/* On-chain save option */}
            {isConnected && (
              <div className="glass rounded-xl p-3 mb-4 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-accent" />
                <p className="text-xs text-txt-3 flex-1">
                  Connected — your response will be stored on 0G Storage (requires gas).
                </p>
              </div>
            )}

            {!isConnected && (
              <div className="glass rounded-xl p-3 mb-4 flex items-center gap-3">
                <span className="w-2 h-2 rounded-full bg-txt-4" />
                <p className="text-xs text-txt-4 flex-1">
                  Connect wallet to save your response on-chain. Otherwise it's stored locally.
                </p>
              </div>
            )}

            {savingOnChain && (
              <div className="glass rounded-xl p-3 mb-4 flex items-center gap-3">
                <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin shrink-0" />
                <p className="text-xs text-txt-3">{uploadProgress || 'Saving to 0G...'}</p>
              </div>
            )}

            <div className="flex items-center justify-between">
              <Button size="lg" onClick={handleSubmit} loading={savingOnChain} icon={<Icon name="send" size={16} />}>
                Submit
              </Button>
              <span className="text-[10px] text-txt-4 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" />
                Powered by 0G Network
              </span>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
