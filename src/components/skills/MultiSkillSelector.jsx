import { useEffect, useState } from 'react';
import { ChevronUp, Plus, X } from 'lucide-react';
import { getMasterSkillCatalog } from '../../services/masterSkillService';
import { SKILL_MASTER_LIST } from '../../utils/skillMasterList';
import ExpandableSkillBrowser from './ExpandableSkillBrowser';
import './MultiSkillSelector.css';

export default function MultiSkillSelector({
  catalog: externalCatalog = null,
  selectedSkills = [],
  onChange,
  title = 'Skills You Can Teach (Optional)',
  subtitle = 'Select one or more skills across any categories, or skip this and add them later from your Provider Dashboard.',
  defaultOpen = false,
}) {
  const [catalog, setCatalog] = useState(() => externalCatalog || SKILL_MASTER_LIST);
  const [browserOpen, setBrowserOpen] = useState(defaultOpen);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (Array.isArray(externalCatalog) && externalCatalog.length > 0) {
      setCatalog(externalCatalog);
      return;
    }
    getMasterSkillCatalog().then(setCatalog).catch(() => {});
  }, [externalCatalog]);

  const handleSelectSkill = ({
    categoryId,
    categoryName,
    subcategoryId,
    subcategoryName,
    skill,
  }) => {
    setNotice('');
    const exists = selectedSkills.some((item) => item.skillId === skill.id);
    if (exists) {
      setNotice(`"${skill.name}" is already in your selected skills.`);
      return;
    }

    const next = [
      ...selectedSkills,
      {
        skillId: skill.id,
        skillName: skill.name,
        categoryId,
        categoryName,
        subcategoryId,
        subcategoryName,
        level: skill.level || 'Beginner-Friendly',
      },
    ];
    onChange(next);
  };

  const handleRemoveSkill = (skillId) => {
    setNotice('');
    onChange(selectedSkills.filter((item) => item.skillId !== skillId));
  };

  return (
    <div className="multi-skill">
      <div className="multi-skill__header">
        <div>
          <span className="multi-skill__title">{title}</span>
          <p className="multi-skill__subtitle">{subtitle}</p>
        </div>
        <button
          type="button"
          className="btn btn--secondary multi-skill__toggle"
          onClick={() => setBrowserOpen((prev) => !prev)}
          aria-expanded={browserOpen}
        >
          {browserOpen ? <ChevronUp size={15} /> : <Plus size={15} />}
          <span>{browserOpen ? 'Hide Skill Browser' : 'Select Skills'}</span>
        </button>
      </div>

      {selectedSkills.length > 0 && (
        <div className="multi-skill__chips" aria-label="Selected skills">
          {selectedSkills.map((item) => (
            <span key={item.skillId} className="multi-skill__chip">
              <span className="multi-skill__chip-text">
                <strong>{item.skillName}</strong>
                <small>
                  {item.categoryName} → {item.subcategoryName}
                </small>
              </span>
              <button
                type="button"
                className="multi-skill__remove"
                onClick={() => handleRemoveSkill(item.skillId)}
                aria-label={`Remove ${item.skillName}`}
              >
                <X size={14} />
              </button>
            </span>
          ))}
        </div>
      )}

      {notice && <p className="multi-skill__notice">{notice}</p>}

      {browserOpen && (
        <div className="multi-skill__browser-wrap">
          <ExpandableSkillBrowser
            catalog={catalog}
            mode="select"
            heading="Add Skills to Your Profile"
            categoriesHeading="Browse Categories"
            onSelectSkill={handleSelectSkill}
          />
        </div>
      )}
    </div>
  );
}
