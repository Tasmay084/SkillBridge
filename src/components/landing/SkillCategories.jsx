import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ArrowUpRight,
  Briefcase,
  Camera,
  ChefHat,
  Compass,
  GraduationCap,
  Hammer,
  HeartPulse,
  Home,
  Landmark,
  Languages,
  Laptop,
  Megaphone,
  Palette,
  Scissors,
  Sparkles,
  Sprout,
  Trophy,
  Wrench,
} from 'lucide-react';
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
  Landmark,
  Languages,
  Laptop,
  Megaphone,
  Palette,
  Scissors,
  Sparkles,
  Sprout,
  Trophy,
  Wrench,
};

const CATEGORY_PHOTOS = {
  computer: '/images/cat-computer.jpg',
  education: '/images/cat-education.jpg',
  arts: '/images/cat-arts.jpg',
  business: '/images/cat-business.jpg',
};

export default function SkillCategories({ selectedCategory, onSelectCategory }) {
  return (
    <section id="skills" className="section section--beige">
      <div className="container">
        <div className="section__header">
          <span className="section__eyebrow">Skill Categories</span>
          <h2 className="section__title">Choose the right skill category and start learning.</h2>
          <p className="section__subtitle">
            Choose from structured, practical learning categories designed for real local growth.
          </p>
        </div>

        <div className="categories__grid">
          {SKILL_CATEGORIES.map((category) => {
            const IconComponent = CATEGORY_ICONS[category.iconName] || Sparkles;
            const isActive = selectedCategory === category.id;
            const photoUrl = CATEGORY_PHOTOS[category.id];

            return (
              <button
                key={category.id}
                type="button"
                className={`category-card ${isActive ? 'category-card--active' : ''}`}
                onClick={() => onSelectCategory(isActive ? 'all' : category.id)}
              >
                {photoUrl && (
                  <div className="category-card__media">
                    <img src={photoUrl} alt={category.name} loading="lazy" />
                  </div>
                )}

                <div className="category-card__top">
                  <span className="category-card__icon">
                    <IconComponent size={20} />
                  </span>
                  <span className="category-card__arrow">
                    <ArrowUpRight size={18} />
                  </span>
                </div>

                <h3 className="category-card__title">{category.name}</h3>
                <p className="category-card__desc">{category.description}</p>
                <span className="category-card__count">
                  {isActive ? 'Selected category' : 'Explore category'}
                </span>
              </button>
            );
          })}
        </div>

        <div className="categories__cta-wrap">
          <Link to="/explore" className="btn btn--primary">
            <span>Browse All Categories</span>
            <ArrowRight size={17} />
          </Link>
        </div>
      </div>
    </section>
  );
}
