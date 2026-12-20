import { useEffect, useState } from 'react';
import { BookOpen, Globe2, GraduationCap, Users } from 'lucide-react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../../firebase/config';
import { ALL_MASTER_SKILLS, SKILL_CATEGORIES } from '../../utils/skillMasterList';
import './PlatformStats.css';

export default function PlatformStats() {
  const [liveCounts, setLiveCounts] = useState({
    mentors: null,
    communities: null,
    activeListings: null,
  });

  useEffect(() => {
    if (!isFirebaseConfigured || !db) return;
    let active = true;

    Promise.all([
      getDocs(collection(db, 'publicProfiles')).catch(() => null),
      getDocs(query(collection(db, 'skillListings'), where('isActive', '==', true))).catch(
        () => null
      ),
    ]).then(([profilesSnap, listingsSnap]) => {
      if (!active) return;

      const locations = new Set();
      let mentorCount = 0;

      if (profilesSnap) {
        mentorCount = profilesSnap.size;
        profilesSnap.forEach((d) => {
          const loc = d.data()?.location?.trim();
          if (loc) locations.add(loc.toLowerCase());
        });
      }

      if (listingsSnap) {
        listingsSnap.forEach((d) => {
          const loc = d.data()?.location?.trim();
          if (loc && loc.toLowerCase() !== 'online') {
            locations.add(loc.toLowerCase());
          }
        });
      }

      setLiveCounts({
        mentors: profilesSnap ? mentorCount : null,
        communities: profilesSnap || listingsSnap ? locations.size : null,
        activeListings: listingsSnap ? listingsSnap.size : null,
      });
    });

    return () => {
      active = false;
    };
  }, []);

  const cards = [
    {
      id: 'learners',
      icon: Users,
      value:
        liveCounts.activeListings !== null && liveCounts.activeListings > 0
          ? `${liveCounts.activeListings}`
          : 'Open Access',
      label: 'Active Learners',
      sub:
        liveCounts.activeListings !== null && liveCounts.activeListings > 0
          ? 'Live published skill sessions'
          : 'Neighbourhood peer learning',
      highlight: false,
    },
    {
      id: 'skills',
      icon: BookOpen,
      value: `${ALL_MASTER_SKILLS.length}`,
      label: 'Professional Skills',
      sub: `Across ${SKILL_CATEGORIES.length} master categories`,
      highlight: false,
    },
    {
      id: 'mentors',
      icon: GraduationCap,
      value: liveCounts.mentors !== null ? `${liveCounts.mentors}` : 'Verified',
      label: 'Expert Mentors',
      sub: 'Local teachers & skilled peers',
      highlight: true,
    },
    {
      id: 'communities',
      icon: Globe2,
      value:
        liveCounts.communities !== null && liveCounts.communities > 0
          ? `${liveCounts.communities}`
          : 'Local',
      label: 'Communities',
      sub: 'Connected neighbourhoods',
      highlight: false,
    },
  ];

  return (
    <section className="stats-strip" aria-label="SkillBridge Community Overview">
      <div className="container">
        <p className="stats-strip__eyebrow">
          Growing local learning community
        </p>

        <div className="stats-strip__grid">
          {cards.map((card) => {
            const Icon = card.icon;
            return (
              <div
                key={card.id}
                className={`stats-card ${card.highlight ? 'stats-card--highlight' : ''}`}
              >
                <span className="stats-card__icon">
                  <Icon size={18} />
                </span>
                <strong className="stats-card__value">{card.value}</strong>
                <span className="stats-card__label">{card.label}</span>
                <small className="stats-card__sub">{card.sub}</small>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

