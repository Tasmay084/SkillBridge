import {
  ArrowUpRight,
  Briefcase,
  Camera,
  ChefHat,
  Compass,
  GraduationCap,
  Hammer,
  HeartPulse,
  Home,
  Languages,
  Laptop,
  Megaphone,
  Palette,
  Scissors,
  Sparkles,
  Sprout,
  Wrench,
} from 'lucide-react';
import { useLanguage } from '../../context/useLanguage';
import { SKILL_CATEGORIES } from '../../utils/homepageData';
import './SkillCategories.css';

const CATEGORY_ICONS = {
  Briefcase,
  Camera,
  ChefHat,
  Compass,
  GraduationCap,
  Hammer,
  HeartPulse,
  Home,
  Languages,
  Laptop,
  Megaphone,
  Palette,
  Scissors,
  Sparkles,
  Sprout,
  Wrench,
};

export default function SkillCategories({ selectedCategory, onSelectCategory }) {
  const { t } = useLanguage();

  return (
    <section id="skills" className="section section--beige">
      <div className="container">
        <div className="section__header">
          <span className="section__eyebrow">{t.categories.eyebrow}</span>
          <h2 className="section__title">{t.categories.title}</h2>
          <p className="section__subtitle">{t.categories.subtitle}</p>
        </div>

        <div className="categories__grid">
          {SKILL_CATEGORIES.map((category) => {
            const IconComponent = CATEGORY_ICONS[category.iconName] || Sparkles;
            const isActive = selectedCategory === category.id;

            return (
              <button
                key={category.id}
                type="button"
                className={`category-card ${isActive ? 'category-card--active' : ''}`}
                onClick={() => onSelectCategory(isActive ? 'all' : category.id)}
              >
                <div className="category-card__top">
                  <span className="category-card__icon">
                    <IconComponent size={22} />
                  </span>
                  <span className="category-card__arrow">
                    <ArrowUpRight size={18} />
                  </span>
                </div>
                <h3 className="category-card__title">{category.name}</h3>
                <p className="category-card__desc">{category.description}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
