import { Search, SlidersHorizontal } from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { SKILL_CATEGORIES } from '../../utils/homepageData';
import './SearchFilterBar.css';

export default function SearchFilterBar({
  searchQuery,
  onSearchChange,
  selectedCategory,
  onCategoryChange,
  onSubmitSearch,
}) {
  const { t } = useLanguage();

  const handleSubmit = (event) => {
    event.preventDefault();
    onSubmitSearch();
  };

  return (
    <section className="search-band" aria-label="Search Skills and Mentors">
      <div className="container">
        <form className="search-bar" onSubmit={handleSubmit}>
          <div className="search-bar__input-group">
            <Search size={20} className="search-bar__icon" />
            <input
              type="text"
              className="search-bar__input"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder={t.search.placeholder}
              aria-label="Search skills or mentors"
            />
          </div>

          <div className="search-bar__select-group">
            <SlidersHorizontal size={18} className="search-bar__icon" />
            <select
              className="search-bar__select"
              value={selectedCategory}
              onChange={(e) => onCategoryChange(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">{t.search.categoryAll}</option>
              {SKILL_CATEGORIES.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" className="btn btn--primary search-bar__submit">
            {t.search.button}
          </button>
        </form>
      </div>
    </section>
  );
}

