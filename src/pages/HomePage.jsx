import { useMemo, useState } from 'react';
import PublicLayout from '../layouts/PublicLayout';
import HeroSection from '../components/landing/HeroSection';
import PlatformStats from '../components/landing/PlatformStats';
import SearchFilterBar from '../components/landing/SearchFilterBar';
import SkillCategories from '../components/landing/SkillCategories';
import FeaturedProviders from '../components/landing/FeaturedProviders';
import SkillDiscoverySection from '../components/skills/SkillDiscoverySection';
import HowItWorks from '../components/landing/HowItWorks';
import CommunityImpact from '../components/landing/CommunityImpact';
import SkillExchangeSection from '../components/landing/SkillExchangeSection';
import TestimonialsSection from '../components/landing/TestimonialsSection';
import {
  DemoModal,
  ProviderModal,
  SwapModal,
} from '../components/landing/HomepageModals';
import { FEATURED_PROVIDERS } from '../utils/homepageData';

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const [demoOpen, setDemoOpen] = useState(false);
  const [activeProvider, setActiveProvider] = useState(null);
  const [activeExchange, setActiveExchange] = useState(null);

  const filteredProviders = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return FEATURED_PROVIDERS.filter((provider) => {
      const matchesCategory =
        selectedCategory === 'all' || provider.category === selectedCategory;

      if (!matchesCategory) return false;
      if (!query) return true;

      const searchableText = [
        provider.name,
        provider.role,
        provider.skillOffered,
        provider.description,
        provider.location,
        provider.sessionType,
        provider.wantsToLearn,
      ]
        .join(' ')
        .toLowerCase();

      return searchableText.includes(query);
    });
  }, [searchQuery, selectedCategory]);

  const scrollToProviders = () => {
    const target = document.getElementById('providers');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleSelectCategory = (categoryId) => {
    setSelectedCategory(categoryId);
    scrollToProviders();
  };

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('all');
  };

  const hasActiveFilters = searchQuery.trim().length > 0 || selectedCategory !== 'all';

  const handleHeroSearch = (query) => {
    setSearchQuery(query);
    scrollToProviders();
  };

  return (
    <PublicLayout>
      <HeroSection
        onOpenDemo={() => setDemoOpen(true)}
        onSearchSkills={handleHeroSearch}
      />

      <PlatformStats />

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
        onSubmitSearch={scrollToProviders}
      />

      <SkillCategories
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
      />

      <FeaturedProviders
        providers={filteredProviders}
        hasActiveFilters={hasActiveFilters}
        onResetFilters={handleResetFilters}
        onSelectProvider={(provider) => setActiveProvider(provider)}
      />

      <SkillDiscoverySection />

      <HowItWorks />

      <CommunityImpact />

      <SkillExchangeSection onProposeSwap={(exchange) => setActiveExchange(exchange)} />

      <TestimonialsSection />

      {demoOpen && <DemoModal onClose={() => setDemoOpen(false)} />}

      <ProviderModal
        provider={activeProvider}
        onClose={() => setActiveProvider(null)}
      />

      <SwapModal
        exchange={activeExchange}
        onClose={() => setActiveExchange(null)}
      />
    </PublicLayout>
  );
}
