import { Link } from 'react-router-dom';
import { ArrowRight, CalendarCheck, MessageSquareHeart, Search, Users, Video } from 'lucide-react';
import { HOW_IT_WORKS_STEPS } from '../../utils/homepageData';
import './HowItWorks.css';

const STEP_ICONS = {
  Search,
  MessageSquareHeart,
  Users,
};

export default function HowItWorks() {
  return (
    <section id="how-it-works" className="section section--cream">
      <div className="container">
        <div className="how-split">
          {/* Left peach showcase card with Indian mentor portrait */}
          <div className="how-split__visual">
            <span className="how-split__pill-title">How It Works</span>

            <div className="how-split__tags" aria-hidden="true">
              <span>Discover a skill</span>
              <span>Connect with a mentor</span>
              <span>Book a session</span>
            </div>

            <div className="how-split__photo-wrap">
              <img
                src="/images/how-it-works-mentor.jpg"
                alt="Friendly Indian mentor teaching a local skill session on laptop"
                loading="lazy"
              />
            </div>

            <div className="how-split__call-bar" aria-hidden="true">
              <span className="is-orange">
                <Video size={16} />
              </span>
              <span>
                <CalendarCheck size={16} />
              </span>
              <span>
                <MessageSquareHeart size={16} />
              </span>
            </div>
          </div>

          {/* Right guided step-by-step column */}
          <div className="how-split__content">
            <span className="section__eyebrow">01 • Simple Local Journey</span>
            <h2 className="how-split__title">
              Follow a guided step-by-step learning journey
            </h2>

            <div className="how-split__steps">
              {HOW_IT_WORKS_STEPS.map((item) => {
                const Icon = STEP_ICONS[item.iconName] || Search;
                return (
                  <div key={item.step} className="how-step-row">
                    <span className="how-step-row__badge">{item.step}</span>
                    <div className="how-step-row__body">
                      <div className="how-step-row__head">
                        <Icon size={16} />
                        <h3>{item.title}</h3>
                      </div>
                      <p>{item.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>

            <Link to="/register" className="btn btn--primary">
              <span>Start Learning Now</span>
              <ArrowRight size={17} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
