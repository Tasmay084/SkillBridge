import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Edit3,
  FolderPlus,
  Loader2,
  Plus,
  Power,
  Search,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  addMasterCategory,
  addMasterSubcategory,
  addSkillToMasterCatalog,
  ensureMasterSkillsSeeded,
  getAllMasterSkillCatalog,
  updateMasterCategoryName,
  updateMasterSkill,
  updateMasterSubcategoryName,
} from '../../services/masterSkillService';
import {
  approveSkillSuggestion,
  getAllSkillSuggestions,
  rejectSkillSuggestion,
} from '../../services/skillSuggestionService';
import './AdminSkillManager.css';

const LEVEL_OPTIONS = ['Beginner-Friendly', 'Intermediate', 'Advanced', 'All Levels'];

export default function AdminSkillManager() {
  const [adminTab, setAdminTab] = useState('catalog');
  const [catalog, setCatalog] = useState([]);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [feedback, setFeedback] = useState('');

  // Search & filter
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all'); // all | active | inactive
  const [expandedCatIds, setExpandedCatIds] = useState({});

  // Add Category Form
  const [newCategoryName, setNewCategoryName] = useState('');
  const [newCategoryDesc, setNewCategoryDesc] = useState('');

  // Add Subcategory Form
  const [subTargetCatId, setSubTargetCatId] = useState('');
  const [newSubcategoryName, setNewSubcategoryName] = useState('');

  // Add Skill Form
  const [skillTargetCatId, setSkillTargetCatId] = useState('');
  const [skillTargetSubId, setSkillTargetSubId] = useState('');
  const [newSkillName, setNewSkillName] = useState('');
  const [newSkillLevel, setNewSkillLevel] = useState('Beginner-Friendly');

  // Inline Edit state: { type: 'category' | 'subcategory' | 'skill', categoryId, subcategoryId, skillId, value, level }
  const [editingItem, setEditingItem] = useState(null);

  // Suggestion Review state: keyed by suggestion.id
  const [approvalDrafts, setApprovalDrafts] = useState({});
  const [rejectNotes, setRejectNotes] = useState({});

  const loadAdminData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [catData, sugData] = await Promise.all([
        getAllMasterSkillCatalog(),
        getAllSkillSuggestions().catch(() => []),
      ]);
      setCatalog(catData);
      setSuggestions(sugData);

      if (catData.length > 0) {
        setSubTargetCatId((prev) => prev || catData[0].id);
        setSkillTargetCatId((prev) => prev || catData[0].id);
        const firstSub = catData[0]?.subcategories?.[0]?.id || '';
        setSkillTargetSubId((prev) => prev || firstSub);
      }
    } catch (err) {
      setError(err.message || 'Could not load Master Skill data.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminData();
  }, [loadAdminData]);

  const selectedSkillCategory = useMemo(
    () => catalog.find((c) => c.id === skillTargetCatId) || catalog[0] || null,
    [catalog, skillTargetCatId]
  );

  const skillSubcategories = useMemo(
    () => selectedSkillCategory?.subcategories || [],
    [selectedSkillCategory]
  );

  useEffect(() => {
    if (skillSubcategories.length > 0) {
      const stillValid = skillSubcategories.some((s) => s.id === skillTargetSubId);
      if (!stillValid) {
        setSkillTargetSubId(skillSubcategories[0].id);
      }
    } else {
      setSkillTargetSubId('');
    }
  }, [skillSubcategories, skillTargetSubId]);

  const pendingCount = useMemo(
    () => suggestions.filter((s) => s.status === 'pending').length,
    [suggestions]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return catalog
      .map((cat) => {
        const catMatches = !q || cat.name.toLowerCase().includes(q);
        const filteredSubs = (cat.subcategories || [])
          .map((sub) => {
            const subMatches = !q || sub.name.toLowerCase().includes(q);
            const filteredSkills = (sub.skills || []).filter((sk) => {
              const activeMatch =
                statusFilter === 'all' ||
                (statusFilter === 'active' && sk.isActive !== false) ||
                (statusFilter === 'inactive' && sk.isActive === false);
              if (!activeMatch) return false;
              if (!q) return true;
              return (
                catMatches ||
                subMatches ||
                sk.name.toLowerCase().includes(q)
              );
            });
            return { ...sub, skills: filteredSkills, _subMatches: subMatches };
          })
          .filter((sub) => {
            if (q) return sub._subMatches || sub.skills.length > 0 || catMatches;
            if (statusFilter !== 'all') return sub.skills.length > 0;
            return true;
          });

        return { ...cat, subcategories: filteredSubs, _catMatches: catMatches };
      })
      .filter((cat) => {
        if (q) return cat._catMatches || cat.subcategories.length > 0;
        if (statusFilter !== 'all') return cat.subcategories.length > 0;
        return true;
      });
  }, [catalog, searchQuery, statusFilter]);

  const handleSeedDefaults = async () => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const created = await ensureMasterSkillsSeeded();
      await loadAdminData();
      setFeedback(
        created
          ? 'Default master skill categories synced to Firestore.'
          : 'All default categories are already synced in Firestore.'
      );
    } catch (err) {
      setError(err.message || 'Could not sync master categories.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddCategory = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const created = await addMasterCategory({
        name: newCategoryName,
        description: newCategoryDesc,
      });
      setNewCategoryName('');
      setNewCategoryDesc('');
      await loadAdminData();
      setExpandedCatIds((prev) => ({ ...prev, [created.id]: true }));
      setFeedback(`Main category "${created.name}" added to the Master Skill List.`);
    } catch (err) {
      setError(err.message || 'Could not add category.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSubcategory = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const created = await addMasterSubcategory({
        categoryId: subTargetCatId,
        name: newSubcategoryName,
      });
      setNewSubcategoryName('');
      await loadAdminData();
      setExpandedCatIds((prev) => ({ ...prev, [subTargetCatId]: true }));
      setFeedback(`Subcategory "${created.name}" added.`);
    } catch (err) {
      setError(err.message || 'Could not add subcategory.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddSkill = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const created = await addSkillToMasterCatalog({
        categoryId: skillTargetCatId,
        subcategoryId: skillTargetSubId,
        skill: {
          name: newSkillName,
          level: newSkillLevel,
        },
      });
      setNewSkillName('');
      await loadAdminData();
      setExpandedCatIds((prev) => ({ ...prev, [skillTargetCatId]: true }));
      setFeedback(`Skill "${created.name}" added and is now live in Learner and Provider modes.`);
    } catch (err) {
      setError(err.message || 'Could not add skill.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEdit = async () => {
    if (!editingItem) return;
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      if (editingItem.type === 'category') {
        await updateMasterCategoryName({
          categoryId: editingItem.categoryId,
          name: editingItem.value,
        });
        setFeedback(`Category renamed to "${editingItem.value.trim()}".`);
      } else if (editingItem.type === 'subcategory') {
        await updateMasterSubcategoryName({
          categoryId: editingItem.categoryId,
          subcategoryId: editingItem.subcategoryId,
          name: editingItem.value,
        });
        setFeedback(`Subcategory renamed to "${editingItem.value.trim()}".`);
      } else if (editingItem.type === 'skill') {
        await updateMasterSkill({
          categoryId: editingItem.categoryId,
          subcategoryId: editingItem.subcategoryId,
          skillId: editingItem.skillId,
          name: editingItem.value,
          level: editingItem.level,
        });
        setFeedback(`Skill "${editingItem.value.trim()}" updated.`);
      }
      setEditingItem(null);
      await loadAdminData();
    } catch (err) {
      setError(err.message || 'Could not save changes.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleSkillActive = async (categoryId, subcategoryId, skill) => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const nextActive = skill.isActive === false;
      await updateMasterSkill({
        categoryId,
        subcategoryId,
        skillId: skill.id,
        isActive: nextActive,
      });
      await loadAdminData();
      setFeedback(
        `"${skill.name}" is now ${nextActive ? 'Active (visible to learners and providers)' : 'Inactive (hidden from new listings)'}.`
      );
    } catch (err) {
      setError(err.message || 'Could not update skill status.');
    } finally {
      setBusy(false);
    }
  };

  const getDraft = (sug) =>
    approvalDrafts[sug.id] || {
      categoryId: sug.categoryId || catalog[0]?.id || '',
      subcategoryId: sug.subcategoryId || '',
      newCategoryName: '',
      newSubcategoryName: '',
      skillName: sug.proposedSkillName || '',
      level: 'Beginner-Friendly',
    };

  const updateDraft = (sugId, patch) => {
    setApprovalDrafts((prev) => {
      const existing = prev[sugId] || {};
      return { ...prev, [sugId]: { ...existing, ...patch } };
    });
  };

  const handleApproveSuggestion = async (sug) => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      const draft = getDraft(sug);
      const result = await approveSkillSuggestion({
        suggestion: sug,
        targetCategoryId: draft.categoryId,
        targetSubcategoryId: draft.subcategoryId,
        newCategoryName: draft.newCategoryName,
        newSubcategoryName: draft.newSubcategoryName,
        approvedSkillName: draft.skillName,
        level: draft.level,
      });
      await loadAdminData();
      setFeedback(
        `Approved "${result.skill.name}" and added it to the central Master Skill List.`
      );
    } catch (err) {
      setError(err.message || 'Could not approve skill suggestion.');
    } finally {
      setBusy(false);
    }
  };

  const handleRejectSuggestion = async (sugId) => {
    setBusy(true);
    setError('');
    setFeedback('');
    try {
      await rejectSkillSuggestion({
        suggestionId: sugId,
        reviewNote: rejectNotes[sugId] || '',
      });
      await loadAdminData();
      setFeedback('Skill suggestion marked as rejected.');
    } catch (err) {
      setError(err.message || 'Could not reject skill suggestion.');
    } finally {
      setBusy(false);
    }
  };

  const toggleCat = (catId) => {
    setExpandedCatIds((prev) => ({ ...prev, [catId]: !prev[catId] }));
  };

  return (
    <div className="admin-skill-manager">
      <div className="admin-skill-manager__banner">
        <div>
          <span className="admin-skill-manager__eyebrow">
            <ShieldCheck size={15} />
            <span>Authorized Admin Panel</span>
          </span>
          <h2>Master Skill Management</h2>
          <p>
            Manage the single central Master Skill List shared across Learner Mode and Provider Mode,
            and review provider skill suggestions.
          </p>
        </div>

        <button
          type="button"
          className="btn btn--secondary"
          disabled={busy}
          onClick={handleSeedDefaults}
        >
          <FolderPlus size={16} />
          <span>Sync Default Catalog</span>
        </button>
      </div>

      <div className="workspace__tabs" role="tablist" aria-label="Admin Skill Management Tabs">
        <button
          type="button"
          className={adminTab === 'catalog' ? 'is-active' : ''}
          onClick={() => setAdminTab('catalog')}
        >
          Master Skill Catalog ({catalog.length} Categories)
        </button>
        <button
          type="button"
          className={adminTab === 'suggestions' ? 'is-active' : ''}
          onClick={() => setAdminTab('suggestions')}
        >
          Skill Suggestions ({pendingCount} Pending)
        </button>
      </div>

      {error && (
        <div className="auth-alert auth-alert--error" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      {feedback && (
        <div className="auth-alert auth-alert--success">
          <CheckCircle2 size={18} />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <div className="workspace-empty">
          <Loader2 size={22} className="spin" />
          <p>Loading Master Skill catalog and suggestions...</p>
        </div>
      ) : adminTab === 'catalog' ? (
        <div className="admin-skill-manager__content">
          {/* Creation Forms Grid */}
          <div className="admin-forms-grid">
            <form className="dashboard-card admin-form-card" onSubmit={handleAddCategory}>
              <h3>1. Add Main Category</h3>
              <label>
                Category Name
                <input
                  type="text"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  placeholder="e.g. Robotics & IoT"
                  required
                />
              </label>
              <label>
                Short Description (Optional)
                <input
                  type="text"
                  value={newCategoryDesc}
                  onChange={(e) => setNewCategoryDesc(e.target.value)}
                  placeholder="e.g. Electronics, sensors, and embedded systems"
                />
              </label>
              <button type="submit" className="btn btn--primary" disabled={busy}>
                <Plus size={16} />
                <span>Add Category</span>
              </button>
            </form>

            <form className="dashboard-card admin-form-card" onSubmit={handleAddSubcategory}>
              <h3>2. Add Subcategory</h3>
              <label>
                Main Category
                <select
                  value={subTargetCatId}
                  onChange={(e) => setSubTargetCatId(e.target.value)}
                  required
                >
                  {catalog.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Subcategory Name
                <input
                  type="text"
                  value={newSubcategoryName}
                  onChange={(e) => setNewSubcategoryName(e.target.value)}
                  placeholder="e.g. Arduino & Microcontrollers"
                  required
                />
              </label>
              <button type="submit" className="btn btn--primary" disabled={busy}>
                <Plus size={16} />
                <span>Add Subcategory</span>
              </button>
            </form>

            <form className="dashboard-card admin-form-card" onSubmit={handleAddSkill}>
              <h3>3. Add Individual Skill</h3>
              <label>
                Main Category
                <select
                  value={skillTargetCatId}
                  onChange={(e) => setSkillTargetCatId(e.target.value)}
                  required
                >
                  {catalog.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Subcategory
                <select
                  value={skillTargetSubId}
                  onChange={(e) => setSkillTargetSubId(e.target.value)}
                  required
                  disabled={skillSubcategories.length === 0}
                >
                  {skillSubcategories.length === 0 ? (
                    <option value="">No subcategories yet</option>
                  ) : (
                    skillSubcategories.map((sub) => (
                      <option key={sub.id} value={sub.id}>
                        {sub.name}
                      </option>
                    ))
                  )}
                </select>
              </label>
              <label>
                Skill Name
                <input
                  type="text"
                  value={newSkillName}
                  onChange={(e) => setNewSkillName(e.target.value)}
                  placeholder="e.g. ESP32 Wi-Fi Sensor Projects"
                  required
                />
              </label>
              <label>
                Level
                <select
                  value={newSkillLevel}
                  onChange={(e) => setNewSkillLevel(e.target.value)}
                >
                  {LEVEL_OPTIONS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="submit"
                className="btn btn--primary"
                disabled={busy || !skillTargetSubId}
              >
                <Plus size={16} />
                <span>Add Skill</span>
              </button>
            </form>
          </div>

          {/* Search and Filter Bar */}
          <div className="dashboard-card admin-filter-bar">
            <div className="admin-filter-bar__search">
              <Search size={16} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search categories, subcategories, or skills..."
              />
            </div>
            <div className="admin-filter-bar__pills">
              {['all', 'active', 'inactive'].map((st) => (
                <button
                  key={st}
                  type="button"
                  className={`admin-filter-pill ${statusFilter === st ? 'is-active' : ''}`}
                  onClick={() => setStatusFilter(st)}
                >
                  {st === 'all' ? 'All Skills' : st === 'active' ? 'Active Only' : 'Inactive Only'}
                </button>
              ))}
            </div>
          </div>

          {/* Expandable Catalog Tree */}
          <div className="admin-catalog-list">
            {filteredCatalog.length === 0 ? (
              <div className="workspace-empty">
                <p>No categories or skills match your current search or filter.</p>
              </div>
            ) : (
              filteredCatalog.map((cat) => {
                const isExpanded = Boolean(expandedCatIds[cat.id] || searchQuery.trim());
                const totalSkills = (cat.subcategories || []).reduce(
                  (acc, sub) => acc + (sub.skills?.length || 0),
                  0
                );
                const isEditingCat =
                  editingItem?.type === 'category' && editingItem.categoryId === cat.id;

                return (
                  <div key={cat.id} className="dashboard-card admin-cat-card">
                    <div className="admin-cat-card__head">
                      <button
                        type="button"
                        className="admin-cat-card__toggle"
                        onClick={() => toggleCat(cat.id)}
                      >
                        {isExpanded ? <ChevronDown size={18} /> : <ChevronRight size={18} />}
                        {isEditingCat ? null : (
                          <div>
                            <strong>{cat.name}</strong>
                            <span>
                              {cat.subcategories?.length || 0} subcategories · {totalSkills} skills
                            </span>
                          </div>
                        )}
                      </button>

                      {isEditingCat ? (
                        <div className="admin-inline-edit">
                          <input
                            type="text"
                            value={editingItem.value}
                            onChange={(e) =>
                              setEditingItem({ ...editingItem, value: e.target.value })
                            }
                          />
                          <button
                            type="button"
                            className="btn btn--primary btn--sm"
                            disabled={busy}
                            onClick={handleSaveEdit}
                          >
                            <Check size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn--secondary btn--sm"
                            onClick={() => setEditingItem(null)}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn btn--secondary btn--sm"
                          onClick={() =>
                            setEditingItem({
                              type: 'category',
                              categoryId: cat.id,
                              value: cat.name,
                            })
                          }
                        >
                          <Edit3 size={13} />
                          <span>Rename</span>
                        </button>
                      )}
                    </div>

                    {isExpanded && (
                      <div className="admin-cat-card__body">
                        {(cat.subcategories || []).length === 0 ? (
                          <p className="admin-muted">No subcategories in this category yet.</p>
                        ) : (
                          cat.subcategories.map((sub) => {
                            const isEditingSub =
                              editingItem?.type === 'subcategory' &&
                              editingItem.categoryId === cat.id &&
                              editingItem.subcategoryId === sub.id;

                            return (
                              <div key={sub.id} className="admin-sub-block">
                                <div className="admin-sub-block__head">
                                  {isEditingSub ? (
                                    <div className="admin-inline-edit">
                                      <input
                                        type="text"
                                        value={editingItem.value}
                                        onChange={(e) =>
                                          setEditingItem({ ...editingItem, value: e.target.value })
                                        }
                                      />
                                      <button
                                        type="button"
                                        className="btn btn--primary btn--sm"
                                        disabled={busy}
                                        onClick={handleSaveEdit}
                                      >
                                        <Check size={14} />
                                      </button>
                                      <button
                                        type="button"
                                        className="btn btn--secondary btn--sm"
                                        onClick={() => setEditingItem(null)}
                                      >
                                        <X size={14} />
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <h4>
                                        {sub.name} <span>({sub.skills?.length || 0})</span>
                                      </h4>
                                      <button
                                        type="button"
                                        className="btn btn--secondary btn--sm"
                                        onClick={() =>
                                          setEditingItem({
                                            type: 'subcategory',
                                            categoryId: cat.id,
                                            subcategoryId: sub.id,
                                            value: sub.name,
                                          })
                                        }
                                      >
                                        <Edit3 size={12} />
                                        <span>Edit</span>
                                      </button>
                                    </>
                                  )}
                                </div>

                                {(sub.skills || []).length === 0 ? (
                                  <p className="admin-muted">No skills in this subcategory.</p>
                                ) : (
                                  <div className="admin-skill-rows">
                                    {sub.skills.map((sk) => {
                                      const isEditingSk =
                                        editingItem?.type === 'skill' &&
                                        editingItem.categoryId === cat.id &&
                                        editingItem.subcategoryId === sub.id &&
                                        editingItem.skillId === sk.id;
                                      const isActive = sk.isActive !== false;

                                      return (
                                        <div
                                          key={sk.id}
                                          className={`admin-skill-row ${isActive ? '' : 'is-inactive'}`}
                                        >
                                          {isEditingSk ? (
                                            <div className="admin-inline-edit admin-inline-edit--wide">
                                              <input
                                                type="text"
                                                value={editingItem.value}
                                                onChange={(e) =>
                                                  setEditingItem({
                                                    ...editingItem,
                                                    value: e.target.value,
                                                  })
                                                }
                                              />
                                              <select
                                                value={editingItem.level}
                                                onChange={(e) =>
                                                  setEditingItem({
                                                    ...editingItem,
                                                    level: e.target.value,
                                                  })
                                                }
                                              >
                                                {LEVEL_OPTIONS.map((lvl) => (
                                                  <option key={lvl} value={lvl}>
                                                    {lvl}
                                                  </option>
                                                ))}
                                              </select>
                                              <button
                                                type="button"
                                                className="btn btn--primary btn--sm"
                                                disabled={busy}
                                                onClick={handleSaveEdit}
                                              >
                                                <Check size={14} />
                                              </button>
                                              <button
                                                type="button"
                                                className="btn btn--secondary btn--sm"
                                                onClick={() => setEditingItem(null)}
                                              >
                                                <X size={14} />
                                              </button>
                                            </div>
                                          ) : (
                                            <>
                                              <div className="admin-skill-row__info">
                                                <strong>{sk.name}</strong>
                                                <span className="admin-skill-badge">
                                                  {sk.level || 'Beginner-Friendly'}
                                                </span>
                                                <span
                                                  className={`status-pill ${
                                                    isActive
                                                      ? 'status-pill--accepted'
                                                      : 'status-pill--cancelled'
                                                  }`}
                                                >
                                                  {isActive ? 'Active' : 'Inactive'}
                                                </span>
                                              </div>
                                              <div className="admin-skill-row__actions">
                                                <button
                                                  type="button"
                                                  className="btn btn--secondary btn--sm"
                                                  disabled={busy}
                                                  onClick={() =>
                                                    setEditingItem({
                                                      type: 'skill',
                                                      categoryId: cat.id,
                                                      subcategoryId: sub.id,
                                                      skillId: sk.id,
                                                      value: sk.name,
                                                      level: sk.level || 'Beginner-Friendly',
                                                    })
                                                  }
                                                >
                                                  <Edit3 size={12} />
                                                  <span>Edit</span>
                                                </button>
                                                <button
                                                  type="button"
                                                  className="btn btn--secondary btn--sm"
                                                  disabled={busy}
                                                  onClick={() =>
                                                    handleToggleSkillActive(cat.id, sub.id, sk)
                                                  }
                                                >
                                                  <Power size={12} />
                                                  <span>{isActive ? 'Deactivate' : 'Activate'}</span>
                                                </button>
                                              </div>
                                            </>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </div>
                            );
                          })
                        )}
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      ) : (
        /* Admin Review Queue for Provider Skill Suggestions */
        <div className="admin-suggestions-list">
          {suggestions.length === 0 ? (
            <div className="workspace-empty">
              <Sparkles size={24} />
              <p>No skill suggestions have been submitted by providers yet.</p>
            </div>
          ) : (
            suggestions.map((sug) => {
              const draft = getDraft(sug);
              const draftCat = catalog.find((c) => c.id === draft.categoryId) || catalog[0];
              const draftSubs = draftCat?.subcategories || [];

              return (
                <div key={sug.id} className="dashboard-card admin-suggestion-card">
                  <div className="admin-suggestion-card__head">
                    <div>
                      <span className={`status-pill status-pill--${sug.status}`}>
                        {sug.status}
                      </span>
                      <h3>{sug.proposedSkillName}</h3>
                      <p className="admin-suggestion-card__meta">
                        Suggested by <strong>{sug.providerName || 'Provider'}</strong> ·{' '}
                        {sug.categoryName || sug.categoryId} →{' '}
                        {sug.subcategoryName || sug.subcategoryId}
                      </p>
                    </div>
                  </div>

                  <p className="admin-suggestion-card__desc">{sug.description}</p>

                  {sug.status === 'pending' ? (
                    <div className="admin-suggestion-card__review">
                      <div className="admin-suggestion-review-grid">
                        <label>
                          Approved Skill Name
                          <input
                            type="text"
                            value={draft.skillName}
                            onChange={(e) => updateDraft(sug.id, { skillName: e.target.value })}
                          />
                        </label>
                        <label>
                          Target Category
                          <select
                            value={draft.categoryId}
                            onChange={(e) => {
                              const nextCatId = e.target.value;
                              const nextCat = catalog.find((c) => c.id === nextCatId);
                              updateDraft(sug.id, {
                                categoryId: nextCatId,
                                subcategoryId: nextCat?.subcategories?.[0]?.id || '',
                              });
                            }}
                          >
                            {catalog.map((cat) => (
                              <option key={cat.id} value={cat.id}>
                                {cat.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Target Subcategory
                          <select
                            value={draft.subcategoryId}
                            onChange={(e) =>
                              updateDraft(sug.id, { subcategoryId: e.target.value })
                            }
                            disabled={Boolean(draft.newCategoryName?.trim())}
                          >
                            {draftSubs.map((sub) => (
                              <option key={sub.id} value={sub.id}>
                                {sub.name}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label>
                          Or Create New Category (Optional)
                          <input
                            type="text"
                            value={draft.newCategoryName || ''}
                            onChange={(e) =>
                              updateDraft(sug.id, { newCategoryName: e.target.value })
                            }
                            placeholder="Leave blank to use selected"
                          />
                        </label>
                        <label>
                          Or Create New Subcategory (Optional)
                          <input
                            type="text"
                            value={draft.newSubcategoryName || ''}
                            onChange={(e) =>
                              updateDraft(sug.id, { newSubcategoryName: e.target.value })
                            }
                            placeholder="Leave blank to use selected"
                          />
                        </label>
                        <label>
                          Rejection Note (if rejecting)
                          <input
                            type="text"
                            value={rejectNotes[sug.id] || ''}
                            onChange={(e) =>
                              setRejectNotes((prev) => ({ ...prev, [sug.id]: e.target.value }))
                            }
                            placeholder="Optional reason for provider"
                          />
                        </label>
                      </div>

                      <div className="admin-suggestion-card__actions">
                        <button
                          type="button"
                          className="btn btn--primary"
                          disabled={busy}
                          onClick={() => handleApproveSuggestion(sug)}
                        >
                          <Check size={16} />
                          <span>Approve &amp; Add to Master List</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn--secondary"
                          disabled={busy}
                          onClick={() => handleRejectSuggestion(sug.id)}
                        >
                          <X size={16} />
                          <span>Reject</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="admin-muted">
                      {sug.status === 'approved'
                        ? `Approved and published as "${sug.approvedSkillName || sug.proposedSkillName}".`
                        : `Rejected.${sug.reviewNote ? ` Note: ${sug.reviewNote}` : ''}`}
                    </p>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

