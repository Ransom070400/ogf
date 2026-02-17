import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useForms } from '@/context/FormContext';
import { useWallet } from '@/context/WalletContext';
import { useOGStorage } from '@/hooks/useOGStorage';
import { Icon } from '@/components/ui/Icons';
import Button from '@/components/ui/Button';
import { FIELD_TYPES } from '@/config/constants';
import { generateId, truncateAddress } from '@/utils/helpers';
import { explorerTxUrl } from '@/config/og';
import toast from 'react-hot-toast';

/* ── FIELD TYPE PICKER ── */
function FieldTypePicker({ onAdd }) {
  const types = Object.values(FIELD_TYPES);
  return (
    <div className="grid grid-cols-2 gap-2">
      {types.map((t) => (
        <button
          key={t.id}
          onClick={() => onAdd(t.id)}
          className="glass rounded-xl p-3 flex items-center gap-2.5 text-left group transition-all duration-200 hover:border-accent-border cursor-pointer"
        >
          <span className="text-txt-3 group-hover:text-accent transition-colors"><Icon name={t.icon} size={16} /></span>
          <span className="text-xs text-txt-2 group-hover:text-txt-1 font-medium transition-colors">{t.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ── SINGLE FIELD EDITOR ── */
function FieldEditor({ field, index, onChange, onDelete, onMove, total }) {
  const typeInfo = Object.values(FIELD_TYPES).find((t) => t.id === field.type);
  const hasOptions = ['multiple', 'checkbox', 'dropdown'].includes(field.type);
  const update = (key, value) => onChange(field.id, { ...field, [key]: value });

  const addOption = () => update('options', [...(field.options || []), '']);
  const updateOption = (i, value) => { const opts = [...(field.options || [])]; opts[i] = value; update('options', opts); };
  const removeOption = (i) => update('options', (field.options || []).filter((_, idx) => idx !== i));

  return (
    <motion.div layout initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 12 }}
      className="glass rounded-2xl p-5 group relative hover:border-stroke-hover transition-all">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-txt-4"><Icon name="grip" size={16} /></span>
          <span className="text-accent"><Icon name={typeInfo?.icon || 'type'} size={15} /></span>
          <span className="text-xs text-txt-3 font-medium">{typeInfo?.label || field.type}</span>
          <span className="text-[10px] text-txt-4 font-mono ml-1">#{index + 1}</span>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          {index > 0 && (
            <button onClick={() => onMove(index, index - 1)} className="p-1 text-txt-4 hover:text-txt-2 transition-colors rotate-90">
              <Icon name="chevron-down" size={14} />
            </button>
          )}
          {index < total - 1 && (
            <button onClick={() => onMove(index, index + 1)} className="p-1 text-txt-4 hover:text-txt-2 transition-colors -rotate-90">
              <Icon name="chevron-down" size={14} />
            </button>
          )}
          <button onClick={() => onDelete(field.id)} className="p-1 text-txt-4 hover:text-danger transition-colors ml-1">
            <Icon name="trash" size={14} />
          </button>
        </div>
      </div>
      <input value={field.label} onChange={(e) => update('label', e.target.value)} placeholder="Question label..."
        className="w-full bg-transparent text-txt-1 font-body font-medium text-sm placeholder:text-txt-4 mb-3 border-b border-transparent focus:border-accent/30 pb-1 transition-colors" />
      <input value={field.placeholder || ''} onChange={(e) => update('placeholder', e.target.value)} placeholder="Placeholder text (optional)"
        className="w-full bg-transparent text-txt-3 text-xs placeholder:text-txt-4 mb-4" />
      {hasOptions && (
        <div className="mb-4 space-y-2">
          <div className="text-[10px] text-txt-4 uppercase tracking-wider font-semibold mb-2">Options</div>
          {(field.options || []).map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-txt-4 text-xs w-5 text-center">{i + 1}.</span>
              <input value={opt} onChange={(e) => updateOption(i, e.target.value)} placeholder={`Option ${i + 1}`}
                className="flex-1 bg-surface-3 rounded-lg px-3 py-1.5 text-xs text-txt-1 placeholder:text-txt-4 border border-stroke focus:border-accent/30 transition-colors" />
              <button onClick={() => removeOption(i)} className="text-txt-4 hover:text-danger transition-colors"><Icon name="trash" size={13} /></button>
            </div>
          ))}
          <button onClick={addOption} className="text-xs text-accent/70 hover:text-accent flex items-center gap-1 mt-1 transition-colors">
            <Icon name="plus" size={13} /> Add option
          </button>
        </div>
      )}
      <div className="flex items-center gap-2">
        <button onClick={() => update('required', !field.required)}
          className={`w-8 h-5 rounded-full transition-all duration-200 relative ${field.required ? 'bg-accent' : 'bg-surface-4'}`}>
          <span className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-200 ${field.required ? 'left-3.5' : 'left-0.5'}`} />
        </button>
        <span className="text-xs text-txt-3">Required</span>
      </div>
    </motion.div>
  );
}

/* ── LIVE PREVIEW ── */
function LivePreview({ form }) {
  return (
    <div className="glass-strong rounded-2xl p-6 sticky top-24">
      <div className="text-[10px] text-txt-4 uppercase tracking-wider font-semibold mb-4">Live Preview</div>
      <div className="mb-6">
        <h3 className="font-display font-semibold text-txt-1 text-lg leading-tight">{form.title || 'Untitled Form'}</h3>
        {form.description && <p className="text-xs text-txt-3 mt-1">{form.description}</p>}
      </div>
      {form.fields.length === 0 ? (
        <div className="text-center py-8 text-txt-4 text-xs">Add fields to see the preview</div>
      ) : (
        <div className="space-y-4">
          {form.fields.map((field) => (
            <div key={field.id}>
              <label className="text-xs text-txt-2 font-medium mb-1.5 block">
                {field.label || 'Untitled'}{field.required && <span className="text-accent ml-0.5">*</span>}
              </label>
              {field.type === 'long_text' ? (
                <textarea rows={3} placeholder={field.placeholder} className="w-full bg-surface-3 rounded-lg px-3 py-2 text-xs text-txt-1 placeholder:text-txt-4 border border-stroke resize-none" readOnly />
              ) : field.type === 'rating' ? (
                <div className="flex gap-1">{[1,2,3,4,5].map((n) => <span key={n} className="text-txt-4"><Icon name="star" size={20} /></span>)}</div>
              ) : ['multiple', 'checkbox'].includes(field.type) ? (
                <div className="space-y-1.5">{(field.options || []).map((opt, i) => (
                  <label key={i} className="flex items-center gap-2 text-xs text-txt-2">
                    <span className={`w-4 h-4 rounded-${field.type === 'multiple' ? 'full' : 'sm'} border border-stroke`} />
                    {opt || `Option ${i + 1}`}
                  </label>
                ))}</div>
              ) : field.type === 'dropdown' ? (
                <select className="w-full bg-surface-3 rounded-lg px-3 py-2 text-xs text-txt-3 border border-stroke appearance-none">
                  <option>Select...</option>
                  {(field.options || []).map((opt, i) => <option key={i}>{opt}</option>)}
                </select>
              ) : (
                <input type="text" placeholder={field.placeholder || ''} className="w-full bg-surface-3 rounded-lg px-3 py-2 text-xs text-txt-1 placeholder:text-txt-4 border border-stroke" readOnly />
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ── ON-CHAIN STATUS PANEL ── */
function OnChainPanel({ form, onPublish, isPublishing, uploadProgress }) {
  if (form.onChain) {
    return (
      <div className="glass-strong rounded-2xl p-5 sticky top-[calc(100vh-180px)]">
        <div className="flex items-center gap-2 mb-3">
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
          <span className="text-xs text-accent font-semibold">Published on 0G</span>
        </div>
        <div className="space-y-2">
          <div>
            <span className="text-[10px] text-txt-4 uppercase tracking-wider font-semibold">Root Hash</span>
            <button
              onClick={() => { navigator.clipboard.writeText(form.rootHash); toast.success('Root hash copied!'); }}
              className="w-full mt-1 bg-surface-3/60 rounded-lg px-3 py-2 text-[10px] text-txt-2 font-mono truncate text-left hover:bg-surface-4/60 transition-colors flex items-center gap-2"
            >
              <span className="truncate flex-1">{form.rootHash}</span>
              <Icon name="copy" size={11} className="text-txt-4 shrink-0" />
            </button>
          </div>
          {form.txHash && (
            <a href={explorerTxUrl(form.txHash)} target="_blank" rel="noopener noreferrer"
              className="block text-[10px] text-accent/70 hover:text-accent font-mono transition-colors">
              View tx on explorer →
            </a>
          )}
          <button
            onClick={() => {
              navigator.clipboard.writeText(`${window.location.origin}/form/${form.rootHash}`);
              toast.success('Share link copied!');
            }}
            className="w-full mt-2"
          >
            <Button variant="secondary" size="sm" className="w-full" icon={<Icon name="copy" size={14} />}>
              Copy Share Link
            </Button>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="glass-strong rounded-2xl p-5 sticky top-[calc(100vh-160px)]">
      <div className="flex items-center gap-2 mb-3">
        <span className="w-2 h-2 rounded-full bg-warn" />
        <span className="text-xs text-txt-2 font-semibold">Not yet published</span>
      </div>
      <p className="text-xs text-txt-3 mb-4 leading-relaxed">
        Publish to 0G Storage to share via permanent link. Requires A0GI for gas.
      </p>
      {isPublishing && uploadProgress && (
        <div className="mb-3 flex items-center gap-2">
          <span className="w-4 h-4 border-2 border-accent/30 border-t-accent rounded-full animate-spin shrink-0" />
          <span className="text-xs text-txt-3">{uploadProgress}</span>
        </div>
      )}
      <Button
        className="w-full"
        onClick={onPublish}
        loading={isPublishing}
        icon={<Icon name="share" size={15} />}
      >
        Publish to 0G
      </Button>
    </div>
  );
}

/* ── MAIN BUILDER PAGE ── */
export default function BuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { getForm, updateForm, markPublished } = useForms();
  const { address } = useWallet();
  const { upload, isUploading, uploadProgress } = useOGStorage();
  const form = getForm(id);

  const [title, setTitle] = useState(form?.title || '');
  const [description, setDescription] = useState(form?.description || '');
  const [fields, setFields] = useState(form?.fields || []);
  const [showPicker, setShowPicker] = useState(false);

  useEffect(() => { if (!form) navigate('/dashboard'); }, [form, navigate]);

  // Auto-save locally
  useEffect(() => {
    if (!id) return;
    const timer = setTimeout(() => { updateForm(id, { title, description, fields }); }, 400);
    return () => clearTimeout(timer);
  }, [id, title, description, fields, updateForm]);

  const addField = (type) => {
    const newField = {
      id: generateId(), type, label: '', placeholder: '', required: false,
      options: ['multiple', 'checkbox', 'dropdown'].includes(type) ? ['Option 1', 'Option 2'] : [],
    };
    setFields((prev) => [...prev, newField]);
    setShowPicker(false);
  };

  const updateField = (fieldId, updated) => setFields((prev) => prev.map((f) => f.id === fieldId ? updated : f));
  const deleteField = (fieldId) => setFields((prev) => prev.filter((f) => f.id !== fieldId));
  const moveField = (from, to) => {
    setFields((prev) => { const a = [...prev]; const [m] = a.splice(from, 1); a.splice(to, 0, m); return a; });
  };

  const handlePublish = async () => {
    if (!fields.length) { toast.error('Add at least one field before publishing.'); return; }

    const toastId = toast.loading('Publishing to 0G Storage...');
    const payload = {
      id, title, description, fields, owner: address,
      createdAt: form?.createdAt || Date.now(), publishedAt: Date.now(), version: 1,
    };
    const result = await upload(payload);
    if (result) {
      markPublished(id, { rootHash: result.rootHash, txHash: result.txHash });
      toast.success('Published!', { id: toastId });
      navigator.clipboard.writeText(`${window.location.origin}/form/${result.rootHash}`);
      toast.success('Share link copied!');
    } else {
      toast.error('Publish failed. Check your A0GI balance.', { id: toastId });
    }
  };

  if (!form) return null;

  const formState = { ...form, title, description, fields };

  return (
    <div className="min-h-screen bg-surface-0 pt-20 pb-16 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <Link to="/dashboard" className="text-txt-3 hover:text-txt-1 transition-colors"><Icon name="arrow-left" size={18} /></Link>
            <div className="text-xs text-txt-4 font-mono">Editing</div>
            {form.onChain && (
              <span className="inline-flex items-center gap-1 text-[10px] text-accent bg-accent/8 rounded-full px-2 py-0.5">
                <span className="w-1.5 h-1.5 rounded-full bg-accent" /> On-chain
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Link to={`/form/${form.rootHash || form.id}`}>
              <Button variant="secondary" size="sm" icon={<Icon name="eye" size={14} />}>Preview</Button>
            </Link>
            <Link to={`/responses/${form.id}`}>
              <Button variant="secondary" size="sm" icon={<Icon name="chart" size={14} />}>Responses</Button>
            </Link>
          </div>
        </div>

        {/* Main layout */}
        <div className="grid lg:grid-cols-5 gap-8">
          {/* Editor: 3 cols */}
          <div className="lg:col-span-3 space-y-6">
            <div className="glass rounded-2xl p-6">
              <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Form title..."
                className="w-full bg-transparent font-display text-2xl font-bold text-txt-1 placeholder:text-txt-4 mb-3 tracking-tight" />
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Add a description (optional)" rows={2}
                className="w-full bg-transparent text-sm text-txt-2 placeholder:text-txt-4 resize-none leading-relaxed" />
              <div className="flex items-center gap-3 mt-3 pt-3 border-t border-stroke">
                <span className="text-[10px] text-txt-4 uppercase tracking-wider font-semibold">Auto-saved locally</span>
                <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              {fields.map((field, i) => (
                <FieldEditor key={field.id} field={field} index={i} total={fields.length}
                  onChange={updateField} onDelete={deleteField} onMove={moveField} />
              ))}
            </AnimatePresence>

            <div>
              <Button variant="secondary" onClick={() => setShowPicker(!showPicker)} icon={<Icon name="plus" size={16} />} className="w-full">
                Add Field
              </Button>
              <AnimatePresence>
                {showPicker && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="mt-3 overflow-hidden">
                    <FieldTypePicker onAdd={addField} />
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>

          {/* Right sidebar: preview + publish */}
          <div className="lg:col-span-2 hidden lg:block space-y-6">
            <LivePreview form={formState} />
            <OnChainPanel form={formState} onPublish={handlePublish} isPublishing={isUploading} uploadProgress={uploadProgress} />
          </div>
        </div>

        {/* Mobile publish button */}
        <div className="lg:hidden mt-8">
          <OnChainPanel form={formState} onPublish={handlePublish} isPublishing={isUploading} uploadProgress={uploadProgress} />
        </div>
      </div>
    </div>
  );
}
