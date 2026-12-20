import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, Loader2, Sparkles, X } from 'lucide-react';
import { submitSkillSuggestion } from '../../services/skillSuggestionService';

export default function SuggestSkillModal({
  catalog = [],
  providerUid,
  providerName,
  onClose,
  onSubmitted,
}) {
  const [proposedSkillName, setProposedSkillName] = useState('');
  const [categoryId, setCategoryId] = useState(catalog[0]?.id || '');
  const [subcategoryId, setSubcategoryId] = useState(catalog[0]?.subcategories?.[0]?.id || '');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const selectedCategory = useMemo(
    () => catalog.find((c) => c.id === categoryId) || catalog[0] || null,
    [catalog, categoryId]
  );

  const subcategories = useMemo(
    () => selectedCategory?.subcategories || [],
    [selectedCategory]
  );

  useEffect(() => {
    if (subcategories.length > 0) {
      const valid = subcategories.some((s) => s.id === subcategoryId);
      if (!valid) {
        setSubcategoryId(subcategories[0].id);
      }
    } else {
      setSubcategoryId('');
    }
  }, [subcategories, subcategoryId]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const selectedSub = subcategories.find((s) => s.id === subcategoryId);
      await submitSkillSuggestion({
        proposedSkillName,
        categoryId: selectedCategory?.id || categoryId,
        categoryName: selectedCategory?.name || categoryId,
        subcategoryId: selectedSub?.id || subcategoryId,
        subcategoryName: selectedSub?.name || subcategoryId,
        description,
        providerUid,
        providerName,
      });
      onSubmitted?.();
    } catch (err) {
      setError(err.message || 'Could not submit your skill suggestion.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="suggest-skill-title">
      <div className="modal-card">
        <div className="modal-card__head">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Sparkles size={18} />
            <h3 id="suggest-skill-title">Suggest a New Skill</h3>
          </div>
          <button
            type="button"
            className="modal-close-btn"
            aria-label="Close modal"
            onClick={onClose}
          >
            <X size={18} />
          </button>
        </div>

        <p style={{ marginTop: 0, color: 'var(--color-text-muted, #5c534a)', fontSize: '0.92rem' }}>
          Propose a new skill to add to SkillBridge&apos;s central Master Skill List. An administrator
          will review and approve it before it appears across Learner and Provider modes.
        </p>

        {error && (
          <div className="auth-alert auth-alert--error" role="alert">
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <form className="workspace-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="suggested-skill-name">Proposed Skill Name</label>
            <input
              id="suggested-skill-name"
              type="text"
              value={proposedSkillName}
              onChange={(e) => setProposedSkillName(e.target.value)}
              placeholder="e.g. Pottery Wheel Throwing"
              maxLength={100}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="suggested-skill-category">Main Category</label>
            <select
              id="suggested-skill-category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              required
            >
              {catalog.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="suggested-skill-subcategory">Subcategory</label>
            <select
              id="suggested-skill-subcategory"
              value={subcategoryId}
              onChange={(e) => setSubcategoryId(e.target.value)}
              disabled={subcategories.length === 0}
              required
            >
              {subcategories.map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="suggested-skill-desc">Brief Explanation</label>
            <textarea
              id="suggested-skill-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Briefly describe what learners will practice and why this skill fits here."
              maxLength={500}
              required
            />
          </div>

          <div className="modal-card__actions">
            <button type="button" className="btn btn--secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn--primary"
              disabled={submitting || !subcategoryId}
            >
              {submitting ? (
                <>
                  <Loader2 size={16} className="spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={16} />
                  <span>Submit Suggestion</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

