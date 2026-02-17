import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForms } from '@/context/FormContext';
import { useWallet } from '@/context/WalletContext';
import { useOGStorage } from '@/hooks/useOGStorage';
import { Icon } from '@/components/ui/Icons';
import Button from '@/components/ui/Button';
import { timeAgo, truncateAddress } from '@/utils/helpers';
import { explorerTxUrl } from '@/config/og';
import toast from 'react-hot-toast';

function OnChainBadge({ form }) {
  if (!form.onChain) {
    return (
      <span className="inline-flex items-center gap-1 text-[10px] text-txt-4 bg-surface-4/50 rounded-full px-2 py-0.5">
        <span className="w-1.5 h-1.5 rounded-full bg-txt-4" />
        Local only
      </span>
    );
  }
  return (
    <a
      href={explorerTxUrl(form.txHash)}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex items-center gap-1 text-[10px] text-accent bg-accent/8 rounded-full px-2 py-0.5 hover:bg-accent/15 transition-colors"
    >
      <span className="w-1.5 h-1.5 rounded-full bg-accent animate-pulse" />
      On-chain
    </a>
  );
}

function FormCard({ form, onDelete, onPublish, isPublishing }) {
  const [showDelete, setShowDelete] = useState(false);
  const [showShare, setShowShare] = useState(false);

  const shareLink = form.rootHash
    ? `${window.location.origin}/form/${form.rootHash}`
    : `${window.location.origin}/form/${form.id}`;

  const copyLink = () => {
    navigator.clipboard.writeText(shareLink);
    toast.success('Link copied!');
  };

  const copyHash = () => {
    if (form.rootHash) {
      navigator.clipboard.writeText(form.rootHash);
      toast.success('Root hash copied!');
    }
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      className="glass rounded-2xl p-5 group hover:border-stroke-hover transition-all duration-300 relative"
    >
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-accent/8 flex items-center justify-center text-accent group-hover:bg-accent/15 transition-colors">
            <Icon name="forms" size={20} />
          </div>
          <div>
            <h3 className="font-display font-semibold text-txt-1 text-sm leading-tight">{form.title}</h3>
            <p className="text-xs text-txt-3 mt-0.5">{timeAgo(form.createdAt)}</p>
          </div>
        </div>
        <button
          onClick={() => setShowDelete(!showDelete)}
          className="text-txt-4 hover:text-danger transition-colors p-1 opacity-0 group-hover:opacity-100"
        >
          <Icon name="trash" size={15} />
        </button>
      </div>

      {form.description && (
        <p className="text-xs text-txt-3 mb-3 line-clamp-2 leading-relaxed">{form.description}</p>
      )}

      {/* On-chain status */}
      <div className="flex items-center gap-3 mb-3">
        <OnChainBadge form={form} />
        <span className="text-xs text-txt-3 flex items-center gap-1.5">
          <Icon name="align-left" size={13} /> {form.fields?.length || 0} fields
        </span>
        <span className="text-xs text-txt-3 flex items-center gap-1.5">
          <Icon name="chart" size={13} /> {form.responses || 0}
        </span>
      </div>

      {/* Root hash display */}
      {form.rootHash && (
        <button
          onClick={copyHash}
          className="w-full text-left mb-3 bg-surface-3/50 rounded-lg px-3 py-1.5 flex items-center gap-2 group/hash hover:bg-surface-4/50 transition-colors"
        >
          <Icon name="link" size={12} className="text-txt-4 shrink-0" />
          <span className="text-[10px] text-txt-3 font-mono truncate">{form.rootHash}</span>
          <Icon name="copy" size={11} className="text-txt-4 shrink-0 opacity-0 group-hover/hash:opacity-100 transition-opacity" />
        </button>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        <Link to={`/builder/${form.id}`} className="flex-1">
          <Button variant="ghost" size="sm" className="w-full" icon={<Icon name="type" size={14} />}>Edit</Button>
        </Link>
        {!form.onChain ? (
          <Button
            variant="primary"
            size="sm"
            className="flex-1"
            onClick={() => onPublish(form)}
            loading={isPublishing}
            icon={<Icon name="share" size={14} />}
          >
            Publish
          </Button>
        ) : (
          <button onClick={copyLink} className="flex-1">
            <Button variant="ghost" size="sm" className="w-full" icon={<Icon name="copy" size={14} />}>Share</Button>
          </button>
        )}
        <Link to={`/responses/${form.id}`} className="flex-1">
          <Button variant="ghost" size="sm" className="w-full" icon={<Icon name="chart" size={14} />}>Data</Button>
        </Link>
      </div>

      {/* Delete confirmation overlay */}
      <AnimatePresence>
        {showDelete && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            className="absolute inset-0 rounded-2xl flex items-center justify-center gap-3 z-10"
            style={{ background: 'rgba(5,5,5,0.92)', backdropFilter: 'blur(8px)' }}
          >
            <span className="text-sm text-txt-2">Delete this form?</span>
            <Button variant="danger" size="sm" onClick={() => onDelete(form.id)}>Delete</Button>
            <Button variant="ghost" size="sm" onClick={() => setShowDelete(false)}>Cancel</Button>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function DashboardPage() {
  const { forms, deleteForm, createForm, markPublished } = useForms();
  const { address } = useWallet();
  const { upload, isUploading, uploadProgress } = useOGStorage();
  const navigate = useNavigate();
  const [publishingId, setPublishingId] = useState(null);
  const [loadHash, setLoadHash] = useState('');

  const handleCreate = () => {
    const form = createForm({ title: 'Untitled Form', description: '', fields: [] }, address);
    navigate(`/builder/${form.id}`);
  };

  const handlePublish = async (form) => {
    if (!form.fields?.length) {
      toast.error('Add at least one field before publishing.');
      return;
    }
    setPublishingId(form.id);
    const toastId = toast.loading('Publishing to 0G Storage...');

    // Build the on-chain payload (only form structure, not responses)
    const payload = {
      id: form.id,
      title: form.title,
      description: form.description,
      fields: form.fields,
      owner: address,
      createdAt: form.createdAt,
      publishedAt: Date.now(),
      version: 1,
    };

    const result = await upload(payload);

    if (result) {
      markPublished(form.id, { rootHash: result.rootHash, txHash: result.txHash });
      toast.success('Published to 0G Storage!', { id: toastId });

      // Copy share link
      const link = `${window.location.origin}/form/${result.rootHash}`;
      navigator.clipboard.writeText(link);
      toast.success('Share link copied to clipboard!');
    } else {
      toast.error('Publish failed. Check your A0GI balance.', { id: toastId });
    }

    setPublishingId(null);
  };

  const handleLoadByHash = () => {
    if (!loadHash.trim()) return;
    navigate(`/form/${loadHash.trim()}`);
  };

  return (
    <div className="min-h-screen bg-surface-0 pt-24 pb-16 px-6">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-end justify-between mb-8">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-txt-1">My Forms</h1>
            <p className="text-sm text-txt-3 mt-1">{forms.length} form{forms.length !== 1 ? 's' : ''}</p>
          </div>
          <Button onClick={handleCreate} icon={<Icon name="plus" size={16} />}>New Form</Button>
        </div>

        {/* Upload progress banner */}
        {isUploading && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass rounded-2xl p-4 mb-6 flex items-center gap-3"
          >
            <span className="w-5 h-5 border-2 border-accent/30 border-t-accent rounded-full animate-spin shrink-0" />
            <div className="flex-1">
              <p className="text-sm text-txt-1 font-medium">Publishing to 0G Storage</p>
              <p className="text-xs text-txt-3 mt-0.5">{uploadProgress}</p>
            </div>
          </motion.div>
        )}

        {/* Load form by root hash */}
        <div className="glass rounded-2xl p-4 mb-6 flex items-center gap-3">
          <Icon name="link" size={16} className="text-txt-3 shrink-0" />
          <input
            value={loadHash}
            onChange={(e) => setLoadHash(e.target.value)}
            placeholder="Load a form by 0G root hash..."
            className="flex-1 bg-transparent text-sm text-txt-1 placeholder:text-txt-4 font-mono"
            onKeyDown={(e) => e.key === 'Enter' && handleLoadByHash()}
          />
          <Button variant="ghost" size="sm" onClick={handleLoadByHash} disabled={!loadHash.trim()}>
            Load
          </Button>
        </div>

        {/* Form grid */}
        {forms.length === 0 ? (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-24">
            <div className="w-16 h-16 rounded-2xl bg-surface-3 flex items-center justify-center mx-auto mb-5 text-txt-3">
              <Icon name="forms" size={28} />
            </div>
            <h2 className="font-display text-xl font-semibold text-txt-1 mb-2">No forms yet</h2>
            <p className="text-sm text-txt-3 mb-8">Create your first decentralized form.</p>
            <Button onClick={handleCreate} icon={<Icon name="plus" size={16} />}>Create Form</Button>
          </motion.div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            <AnimatePresence mode="popLayout">
              {forms.map((form) => (
                <FormCard
                  key={form.id}
                  form={form}
                  onDelete={deleteForm}
                  onPublish={handlePublish}
                  isPublishing={publishingId === form.id}
                />
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>
    </div>
  );
}
