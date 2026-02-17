import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useForms } from '@/context/FormContext';
import { useWallet } from '@/context/WalletContext';
import { useOGStorage } from '@/hooks/useOGStorage';
import { Icon } from '@/components/ui/Icons';
import Button from '@/components/ui/Button';
import { timeAgo, truncateAddress } from '@/utils/helpers';
import { explorerTxUrl } from '@/config/og';
import toast from 'react-hot-toast';

function StatCard({ label, value, icon, accent }) {
  return (
    <div className="glass rounded-2xl p-5">
      <div className="flex items-center gap-2 mb-3">
        <span className={accent ? 'text-accent' : 'text-txt-3'}><Icon name={icon} size={15} /></span>
        <span className="text-xs text-txt-3 font-medium">{label}</span>
      </div>
      <div className="font-display text-3xl font-bold text-txt-1 tracking-tight">{value}</div>
    </div>
  );
}

function ResponseRow({ entry, fields, index, onUpload, isUploading }) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.03 }}
      className="glass rounded-xl hover:border-stroke-hover transition-all"
    >
      {/* Header */}
      <button onClick={() => setExpanded(!expanded)} className="w-full p-4 flex items-center justify-between text-left cursor-pointer">
        <div className="flex items-center gap-3">
          <span className="text-xs text-txt-3 font-mono w-8">#{index + 1}</span>
          {entry.submitter && (
            <span className="text-[10px] text-txt-4 font-mono bg-surface-3 rounded px-1.5 py-0.5">
              {truncateAddress(entry.submitter)}
            </span>
          )}
          {entry.onChain ? (
            <span className="inline-flex items-center gap-1 text-[10px] text-accent bg-accent/8 rounded-full px-2 py-0.5">
              <span className="w-1 h-1 rounded-full bg-accent" /> On-chain
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 text-[10px] text-txt-4 bg-surface-4/50 rounded-full px-2 py-0.5">
              Local
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-txt-4">{timeAgo(entry.submittedAt)}</span>
          <span className={`text-txt-4 transition-transform ${expanded ? 'rotate-180' : ''}`}>
            <Icon name="chevron-down" size={14} />
          </span>
        </div>
      </button>

      {/* Expanded content */}
      {expanded && (
        <div className="px-4 pb-4 border-t border-stroke pt-3 space-y-3">
          {fields.map((field) => {
            const answer = entry.data?.[field.id];
            if (answer === undefined || answer === null || answer === '') return null;
            return (
              <div key={field.id} className="flex items-start gap-3">
                <span className="text-[11px] text-txt-4 font-medium min-w-[120px] pt-0.5 shrink-0 truncate">
                  {field.label || 'Untitled'}
                </span>
                <span className="text-xs text-txt-2 leading-relaxed">
                  {Array.isArray(answer) ? answer.join(', ') : field.type === 'rating' ? `${'★'.repeat(Number(answer))}${'☆'.repeat(5 - Number(answer))}` : String(answer)}
                </span>
              </div>
            );
          })}

          {/* On-chain details */}
          {entry.onChain && entry.rootHash && (
            <div className="mt-3 pt-3 border-t border-stroke">
              <div className="text-[10px] text-txt-4 uppercase tracking-wider font-semibold mb-1.5">0G Storage</div>
              <p className="text-[10px] text-txt-3 font-mono break-all mb-1">{entry.rootHash}</p>
              {entry.txHash && (
                <a href={explorerTxUrl(entry.txHash)} target="_blank" rel="noopener noreferrer"
                  className="text-[10px] text-accent hover:underline">View tx →</a>
              )}
            </div>
          )}

          {/* Upload to 0G button for local-only responses */}
          {!entry.onChain && (
            <Button variant="secondary" size="sm" onClick={() => onUpload(entry)} loading={isUploading}
              icon={<Icon name="share" size={13} />} className="mt-2">
              Save to 0G
            </Button>
          )}
        </div>
      )}
    </motion.div>
  );
}

function FieldSummary({ field, responses }) {
  const answers = responses.map((r) => r.data?.[field.id]).filter((a) => a !== undefined && a !== null && a !== '');
  if (answers.length === 0) return null;

  const isChoice = ['multiple', 'checkbox', 'dropdown'].includes(field.type);
  const isRating = field.type === 'rating';

  if (isChoice) {
    const counts = {};
    answers.forEach((a) => {
      const items = Array.isArray(a) ? a : [a];
      items.forEach((v) => { counts[v] = (counts[v] || 0) + 1; });
    });
    const total = Object.values(counts).reduce((a, b) => a + b, 0);

    return (
      <div className="glass rounded-xl p-4">
        <div className="text-xs text-txt-2 font-medium mb-3">{field.label}</div>
        <div className="space-y-2">
          {Object.entries(counts).sort((a, b) => b[1] - a[1]).map(([option, count]) => (
            <div key={option}>
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-txt-2">{option}</span>
                <span className="text-[10px] text-txt-3 font-mono">{count} ({Math.round(count / total * 100)}%)</span>
              </div>
              <div className="h-1.5 rounded-full bg-surface-4 overflow-hidden">
                <motion.div initial={{ width: 0 }} animate={{ width: `${(count / total) * 100}%` }}
                  transition={{ duration: 0.6 }} className="h-full rounded-full bg-accent/60" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (isRating) {
    const avg = answers.reduce((a, b) => a + Number(b), 0) / answers.length;
    return (
      <div className="glass rounded-xl p-4">
        <div className="text-xs text-txt-2 font-medium mb-2">{field.label}</div>
        <div className="flex items-center gap-2">
          <span className="font-display text-2xl font-bold text-accent">{avg.toFixed(1)}</span>
          <span className="text-xs text-txt-4">/ 5 avg ({answers.length} responses)</span>
        </div>
      </div>
    );
  }

  return null;
}

export default function ResponsesPage() {
  const { id } = useParams();
  const { getForm, getResponses, markResponseOnChain } = useForms();
  const { address } = useWallet();
  const { upload, isUploading } = useOGStorage();
  const form = getForm(id);
  const responses = getResponses(id);
  const [uploadingId, setUploadingId] = useState(null);

  const handleUploadResponse = async (entry) => {
    setUploadingId(entry.id);
    const toastId = toast.loading('Saving response to 0G...');

    const payload = {
      formId: form.id,
      formRootHash: form.rootHash || null,
      responseId: entry.id,
      data: entry.data,
      submitter: entry.submitter || address,
      submittedAt: entry.submittedAt,
    };

    const result = await upload(payload);
    if (result) {
      markResponseOnChain(form.id, entry.id, { rootHash: result.rootHash, txHash: result.txHash });
      toast.success('Response stored on 0G!', { id: toastId });
    } else {
      toast.error('Upload failed.', { id: toastId });
    }
    setUploadingId(null);
  };

  if (!form) {
    return (
      <div className="min-h-screen bg-surface-0 flex items-center justify-center">
        <div className="text-center">
          <h2 className="font-display text-xl font-semibold text-txt-1 mb-2">Form not found</h2>
          <Link to="/dashboard"><Button variant="secondary">Back to Dashboard</Button></Link>
        </div>
      </div>
    );
  }

  const choiceFields = form.fields.filter((f) => ['multiple', 'checkbox', 'dropdown', 'rating'].includes(f.type));
  const onChainCount = responses.filter((r) => r.onChain).length;

  return (
    <div className="min-h-screen bg-surface-0 pt-24 pb-16 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-txt-3 hover:text-txt-1 transition-colors"><Icon name="arrow-left" size={18} /></Link>
            <div>
              <h1 className="font-display text-2xl font-bold tracking-tight text-txt-1">{form.title}</h1>
              <p className="text-xs text-txt-3 mt-0.5">Responses</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to={`/builder/${id}`}><Button variant="ghost" size="sm" icon={<Icon name="type" size={14} />}>Edit</Button></Link>
            <Link to={`/form/${form.rootHash || id}`}><Button variant="ghost" size="sm" icon={<Icon name="eye" size={14} />}>View</Button></Link>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard label="Total" value={responses.length} icon="chart" />
          <StatCard label="On-chain" value={onChainCount} icon="link" accent />
          <StatCard label="Fields" value={form.fields.length} icon="align-left" />
          <StatCard label="Local" value={responses.length - onChainCount} icon="forms" />
        </div>

        {/* Form on-chain status */}
        {form.onChain && form.rootHash && (
          <div className="glass rounded-xl p-4 mb-6 flex items-center gap-3">
            <span className="w-2 h-2 rounded-full bg-accent animate-pulse shrink-0" />
            <div className="flex-1 min-w-0">
              <span className="text-xs text-txt-2 font-medium">Form published on 0G</span>
              <p className="text-[10px] text-txt-3 font-mono truncate mt-0.5">{form.rootHash}</p>
            </div>
            {form.txHash && (
              <a href={explorerTxUrl(form.txHash)} target="_blank" rel="noopener noreferrer"
                className="text-[10px] text-accent shrink-0">View tx →</a>
            )}
          </div>
        )}

        {/* Field summaries */}
        {choiceFields.length > 0 && responses.length > 0 && (
          <div className="mb-8">
            <h2 className="font-display text-sm font-semibold text-txt-2 mb-4">Summary</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {choiceFields.map((f) => <FieldSummary key={f.id} field={f} responses={responses} />)}
            </div>
          </div>
        )}

        {/* Individual responses */}
        <div>
          <h2 className="font-display text-sm font-semibold text-txt-2 mb-4">
            All Responses {responses.length > 0 && <span className="text-txt-4 font-normal">({responses.length})</span>}
          </h2>
          {responses.length === 0 ? (
            <div className="glass rounded-2xl p-12 text-center">
              <div className="w-12 h-12 rounded-xl bg-surface-3 flex items-center justify-center mx-auto mb-4 text-txt-4">
                <Icon name="chart" size={22} />
              </div>
              <p className="text-sm text-txt-3 mb-1">No responses yet</p>
              <p className="text-xs text-txt-4 mb-4">Share your form to start collecting data.</p>
              {form.rootHash && (
                <Button variant="secondary" size="sm" onClick={() => {
                  navigator.clipboard.writeText(`${window.location.origin}/form/${form.rootHash}`);
                  toast.success('Link copied!');
                }} icon={<Icon name="copy" size={13} />}>
                  Copy Share Link
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-2">
              {responses.map((entry, i) => (
                <ResponseRow
                  key={entry.id}
                  entry={entry}
                  fields={form.fields}
                  index={i}
                  onUpload={handleUploadResponse}
                  isUploading={uploadingId === entry.id}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
