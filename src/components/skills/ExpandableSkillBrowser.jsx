import { useMemo, useState } from 'react';
import { ChevronDown, ChevronRight, RotateCcw, Search, Sparkles, X } from 'lucide-react';
import { getSubcategorySkills } from '../../services/masterSkillService';
import { searchMasterSkills } from '../../utils/skillMasterList';
import './ExpandableSkillBrowser.css';

export default function ExpandableSkillBrowser({
  catalog = [],
  selectedCategoryId = 'all',
  selectedSubcategoryId = 'all',
  selectedSkillId = 'all',
  searchValue,
  onSearchChange,
  onSelectSkill,
  onClearSelection,
  mode = 'browse', // 'browse' | 'select'
  heading = 'Find a Skill',
  categoriesHeading = 'Browse Categories',
}) {
  const [internalSearch, setInternalSearch] = useState('');
  const [expandedCategoryId, setExpandedCategoryId] = useState(
    selectedCategoryId && selectedCategoryId !== 'all' ? selectedCategoryId : ''
  );
  const [expandedSubcategoryId, setExpandedSubcategoryId] = useState(
    selectedSubcategoryId && selectedSubcategoryId !== 'all' ? selectedSubcategoryId : ''
  );
  const [loadedSubSkills, setLoadedSubSkills] = useState({});
  const [loadingSubId, setLoadingSubId] = useState('');

  const selectedSkillLabel = useMemo(() => {
    if (!selectedSkillId || selectedSkillId === 'all') return '';
    for (const cat of catalog) {
      const subs = Array.isArray(cat.subcategories) ? cat.subcategories : [];
      for (const sub of subs) {
        const skills = Array.isArray(sub.skills) ? sub.skills : [];
        const matched = skills.find(
          (sk) => sk.id === selectedSkillId || sk.name === selectedSkillId
        );
        if (matched) {
          return `${cat.name} → ${sub.name} → ${matched.name}`;
        }
      }
    }
    return '';
  }, [catalog, selectedSkillId]);

  const queryText = searchValue !== undefined ? searchValue : internalSearch;
  const setQueryText = (val) => {
    if (onSearchChange) {
      onSearchChange(val);
    } else {
      setInternalSearch(val);
    }
  };

  const searchMatches = useMemo(() => {
    const q = queryText.trim();
    if (!q) return [];
    return searchMasterSkills(q, catalog).slice(0, 24);
  }, [queryText, catalog]);

  const handleToggleCategory = (cat) => {
    const isCurrentlyExpanded = expandedCategoryId === cat.id;
    const nextExpanded = isCurrentlyExpanded ? '' : cat.id;
    setExpandedCategoryId(nextExpanded);
    if (nextExpanded !== expandedCategoryId) {
      setExpandedSubcategoryId('');
    }
  };

  const handleToggleSubcategory = async (event, cat, sub) => {
    event.stopPropagation();
    const subKey = sub.id || sub.name;
    const isCurrentlyExpanded = expandedSubcategoryId === subKey;
    const nextExpanded = isCurrentlyExpanded ? '' : subKey;
    setExpandedSubcategoryId(nextExpanded);

    const inlineSkills = Array.isArray(sub.skills)
      ? sub.skills
      : sub.skills && typeof sub.skills === 'object'
        ? Object.values(sub.skills)
        : [];

    if (!isCurrentlyExpanded && inlineSkills.length === 0) {
      const cacheKey = `${cat.id}_${subKey}`;
      if (!loadedSubSkills[cacheKey]) {
        setLoadingSubId(subKey);
        try {
          const fetched = await getSubcategorySkills(cat.id, subKey, catalog);
          setLoadedSubSkills((prev) => ({ ...prev, [cacheKey]: fetched }));
        } finally {
          setLoadingSubId('');
        }
      }
    }
  };

  const handlePickSkill = (event, cat, sub, skill) => {
    if (event?.stopPropagation) event.stopPropagation();
    const resolvedSkill = {
      ...skill,
      id: skill.id || skill.name,
    };
    setExpandedCategoryId(cat.id);
    setExpandedSubcategoryId(sub.id);
    if (onSelectSkill) {
      onSelectSkill({
        categoryId: cat.id,
        categoryName: cat.name,
        subcategoryId: sub.id,
        subcategoryName: sub.name,
        skill: resolvedSkill,
      });
    }
  };

  const hasSelection =
    (selectedCategoryId && selectedCategoryId !== 'all') ||
    (selectedSubcategoryId && selectedSubcategoryId !== 'all') ||
    (selectedSkillId && selectedSkillId !== 'all') ||
    queryText.trim() !== '';

  return (
    <div className="skill-browser">
      <div className="skill-browser__top">
        <h3 className="skill-browser__heading">{heading}</h3>
        {hasSelection && onClearSelection && (
          <button
            type="button"
            className="btn btn--secondary skill-browser__clear"
            onClick={() => {
              setQueryText('');
              setExpandedCategoryId('');
              setExpandedSubcategoryId('');
              onClearSelection();
            }}
          >
            <RotateCcw size={14} />
            <span>Reset Selection</span>
          </button>
        )}
      </div>

      <div className="skill-browser__search">
        <Search size={18} />
        <input
          type="text"
          value={queryText}
          onChange={(e) => setQueryText(e.target.value)}
          placeholder="Search for a skill..."
          aria-label="Search for a skill"
        />
        {queryText && (
          <button
            type="button"
            className="skill-browser__search-clear"
            onClick={() => setQueryText('')}
            aria-label="Clear skill search"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {queryText.trim() && (
        <div className="skill-browser__results-wrap">
          {selectedSkillId && selectedSkillId !== 'all' && selectedSkillLabel && (
        <div className="skill-browser__selected-banner" role="status" aria-live="polite">
          <span>
            Selected Skill: <strong>{selectedSkillLabel}</strong>
          </span>
        </div>
      )}

      <div className="skill-browser__subhead-row">
            <h4 className="skill-browser__subheading">
              Matching Skills ({searchMatches.length})
            </h4>
          </div>
          {searchMatches.length === 0 ? (
            <p className="skill-browser__empty">
              No matching skills found for &ldquo;{queryText.trim()}&rdquo;. You can still browse
              all categories below.
            </p>
          ) : (
            <div className="skill-browser__chips">
              {searchMatches.map((match) => {
                const isSelected = selectedSkillId === match.id;
                return (
                  <button
                    key={match.id}
                    type="button"
                    className={`skill-browser__skill-chip ${isSelected ? 'is-selected' : ''}`}
                    onClick={(e) =>
                      handlePickSkill(
                        e,
                        { id: match.categoryId, name: match.categoryName },
                        { id: match.subcategoryId, name: match.subcategoryName },
                        match
                      )
                    }
                  >
                    <strong>{match.name}</strong>
                    <small>
                      {match.categoryName} → {match.subcategoryName} • {match.level}
                    </small>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {selectedSkillId && selectedSkillId !== 'all' && selectedSkillLabel && (
        <div className="skill-browser__selected-banner" role="status" aria-live="polite">
          <span>
            Selected Skill: <strong>{selectedSkillLabel}</strong>
          </span>
        </div>
      )}

      <div className="skill-browser__subhead-row">
        <h4 className="skill-browser__subheading">{categoriesHeading}</h4>
        <span className="skill-browser__hint">
          {catalog.length} categories • Click a category to expand subcategories &amp; skills
        </span>
      </div>

      <div className="skill-browser__accordion">
        {catalog.map((cat) => {
          const isCatExpanded = expandedCategoryId === cat.id;
          const isCatSelected = selectedCategoryId === cat.id;
          const subs = Array.isArray(cat.subcategories) ? cat.subcategories : [];
          const totalSkills = subs.reduce((sum, s) => sum + (s.skills?.length || 0), 0);

          return (
            <div
              key={cat.id}
              className={`skill-browser__card ${isCatExpanded ? 'is-expanded' : ''} ${
                isCatSelected ? 'is-active' : ''
              }`}
            >
              <button
                type="button"
                className="skill-browser__card-trigger"
                onClick={() => handleToggleCategory(cat)}
                aria-expanded={isCatExpanded}
              >
                <div className="skill-browser__card-title">
                  <strong>{cat.name}</strong>
                  <span>
                    {subs.length} {subs.length === 1 ? 'subcategory' : 'subcategories'} •{' '}
                    {totalSkills} skills
                  </span>
                </div>
                <span className="skill-browser__arrow" aria-hidden="true">
                  {isCatExpanded ? <ChevronDown size={20} /> : <ChevronRight size={20} />}
                </span>
              </button>

              {isCatExpanded && (
                <div className="skill-browser__card-body">
                  {subs.length === 0 ? (
                    <p className="skill-browser__empty-skills">
                      No subcategories are available in this category yet.
                    </p>
                  ) : (
                    subs.map((sub) => {
                      const subKey = sub.id || sub.name;
                      const isSubExpanded = expandedSubcategoryId === subKey;
                      const isSubSelected = selectedSubcategoryId === subKey;
                      const cacheKey = `${cat.id}_${subKey}`;
                      const inlineSkills = Array.isArray(sub.skills)
                        ? sub.skills
                        : sub.skills && typeof sub.skills === 'object'
                          ? Object.values(sub.skills)
                          : [];
                      const skills =
                        inlineSkills.length > 0 ? inlineSkills : loadedSubSkills[cacheKey] || [];

                      return (
                        <div
                          key={subKey}
                          className={`skill-browser__subcard ${isSubExpanded ? 'is-expanded' : ''}`}
                        >
                          <button
                            type="button"
                            className={`skill-browser__sub-trigger ${
                              isSubSelected ? 'is-selected' : ''
                            }`}
                            onClick={(e) => handleToggleSubcategory(e, cat, sub)}
                            aria-expanded={isSubExpanded}
                          >
                            <span>{sub.name}</span>
                            <span className="skill-browser__sub-meta">
                              <small>{skills.length} skills</small>
                              {isSubExpanded ? (
                                <ChevronDown size={16} />
                              ) : (
                                <ChevronRight size={16} />
                              )}
                            </span>
                          </button>

                          {isSubExpanded && (
                            <div className="skill-browser__skills">
                              {loadingSubId === subKey ? (
                                <p className="skill-browser__empty-skills">Loading skills...</p>
                              ) : skills.length === 0 ? (
                                <p className="skill-browser__empty-skills">
                                  No skills are currently available under this subcategory.
                                </p>
                              ) : (
                                skills.map((skill) => {
                                  const skillKey = skill.id || skill.name;
                                  const isSkillSelected =
                                    selectedSkillId === skillKey ||
                                    (selectedSkillId !== 'all' && selectedSkillId === skill.name);
                                  return (
                                    <button
                                      key={skillKey}
                                      type="button"
                                      aria-pressed={isSkillSelected}
                                      className={`skill-browser__skill-btn ${
                                        isSkillSelected ? 'is-selected' : ''
                                      }`}
                                      onClick={(e) => handlePickSkill(e, cat, sub, skill)}
                                    >
                                      <Sparkles size={13} />
                                      <span>{skill.name}</span>
                                      <small>{skill.level}</small>
                                    </button>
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
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
