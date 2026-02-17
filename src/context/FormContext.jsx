import { createContext, useContext, useState, useCallback } from 'react';
import { generateId } from '@/utils/helpers';
import { SAMPLE_FORMS } from '@/config/constants';

const FormContext = createContext(null);

/**
 * FormContext manages all form + response state.
 *
 * Each form object:
 *  {
 *    id: string,              — local ID
 *    title: string,
 *    description: string,
 *    fields: Field[],
 *    responses: number,
 *    createdAt: number,
 *    owner: string,           — wallet address of creator
 *    onChain: boolean,        — whether published to 0G Storage
 *    rootHash: string | null, — 0G Storage merkle root hash
 *    txHash: string | null,   — 0G Storage transaction hash
 *    publishedAt: number | null,
 *  }
 *
 * Responses stored per-form:
 *  {
 *    id: string,
 *    data: Record<fieldId, answer>,
 *    submittedAt: number,
 *    submitter: string | null, — wallet address if connected
 *    onChain: boolean,
 *    rootHash: string | null,
 *    txHash: string | null,
 *  }
 */
export function FormProvider({ children }) {
  const [forms, setForms] = useState(
    SAMPLE_FORMS.map((f) => ({
      ...f,
      owner: null,
      onChain: false,
      rootHash: null,
      txHash: null,
      publishedAt: null,
    }))
  );
  const [responses, setResponses] = useState({});

  /** Create a new form (local-only until published) */
  const createForm = useCallback((data, ownerAddress) => {
    const form = {
      id: generateId(),
      title: data.title || 'Untitled Form',
      description: data.description || '',
      fields: data.fields || [],
      responses: 0,
      createdAt: Date.now(),
      owner: ownerAddress || null,
      onChain: false,
      rootHash: null,
      txHash: null,
      publishedAt: null,
    };
    setForms((prev) => [form, ...prev]);
    return form;
  }, []);

  /** Update form fields (local) */
  const updateForm = useCallback((id, updates) => {
    setForms((prev) => prev.map((f) =>
      f.id === id ? { ...f, ...updates, onChain: false } : f
    ));
  }, []);

  /** Mark form as published on-chain */
  const markPublished = useCallback((id, { rootHash, txHash }) => {
    setForms((prev) => prev.map((f) =>
      f.id === id
        ? { ...f, onChain: true, rootHash, txHash, publishedAt: Date.now() }
        : f
    ));
  }, []);

  /** Delete form */
  const deleteForm = useCallback((id) => {
    setForms((prev) => prev.filter((f) => f.id !== id));
    setResponses((prev) => { const n = { ...prev }; delete n[id]; return n; });
  }, []);

  /** Get form by local ID or rootHash */
  const getForm = useCallback((idOrHash) => {
    return forms.find((f) => f.id === idOrHash || f.rootHash === idOrHash) || null;
  }, [forms]);

  /** Add a form loaded from 0G (prevents duplicates) */
  const addRemoteForm = useCallback((formData, rootHash) => {
    // Check if already exists
    const exists = forms.find((f) => f.rootHash === rootHash);
    if (exists) return exists;

    const form = {
      ...formData,
      id: formData.id || generateId(),
      onChain: true,
      rootHash,
      txHash: null,
      publishedAt: formData.publishedAt || Date.now(),
    };
    setForms((prev) => [form, ...prev]);
    return form;
  }, [forms]);

  /** Submit response to a form */
  const submitResponse = useCallback((formId, data, submitter = null) => {
    const entry = {
      id: generateId(),
      data,
      submittedAt: Date.now(),
      submitter,
      onChain: false,
      rootHash: null,
      txHash: null,
    };
    setResponses((prev) => ({
      ...prev,
      [formId]: [...(prev[formId] || []), entry],
    }));
    setForms((prev) =>
      prev.map((f) => f.id === formId ? { ...f, responses: (f.responses || 0) + 1 } : f)
    );
    return entry;
  }, []);

  /** Mark a response as stored on-chain */
  const markResponseOnChain = useCallback((formId, responseId, { rootHash, txHash }) => {
    setResponses((prev) => ({
      ...prev,
      [formId]: (prev[formId] || []).map((r) =>
        r.id === responseId ? { ...r, onChain: true, rootHash, txHash } : r
      ),
    }));
  }, []);

  /** Get all responses for a form */
  const getResponses = useCallback((formId) => responses[formId] || [], [responses]);

  return (
    <FormContext.Provider value={{
      forms, createForm, updateForm, deleteForm, getForm,
      markPublished, addRemoteForm,
      submitResponse, markResponseOnChain, getResponses,
    }}>
      {children}
    </FormContext.Provider>
  );
}

export const useForms = () => {
  const ctx = useContext(FormContext);
  if (!ctx) throw new Error('useForms must be inside FormProvider');
  return ctx;
};
