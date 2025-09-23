'use client';

import { DjangoAIModel } from '@/lib/djangoSchema';
import { Award, Clock, Heart, Sparkles, Star, TrendingUp } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';

interface RankingChartProps {
  topCharts: DjangoAIModel[];
  featuredApps: DjangoAIModel[];
  newReleases: DjangoAIModel[];
  defaultTab?: RankingType;
}

type RankingType = 'popular' | 'rated' | 'featured' | 'new';

export default function RankingChart({
  topCharts,
  featuredApps,
  newReleases,
  defaultTab = 'popular',
}: RankingChartProps) {
  const [activeTab, setActiveTab] = useState<RankingType>(defaultTab);

  const getRankingData = () => {
    switch (activeTab) {
      case 'popular':
        // Most popular based on favorites and rating
        return [...topCharts]
          .sort((a, b) => {
            const aScore = (a.favorite_count ?? 0) + (a.rating ?? 0) * 100;
            const bScore = (b.favorite_count ?? 0) + (b.rating ?? 0) * 100;
            return bScore - aScore;
          })
          .slice(0, 10);
      case 'rated':
        // Highest rated apps
        return [...topCharts]
          .sort((a, b) => {
            const aRating = a.rating ?? a.rating;
            const bRating = b.rating ?? b.rating;
            if (aRating === bRating) {
              return (b.rating_count ?? 0) - (a.rating_count ?? 0);
            }
            return bRating - aRating;
          })
          .slice(0, 10);
      case 'featured':
        // Featured apps
        return [...topCharts]
          .filter(app => app.is_featured)
          .sort((a, b) => (b.favorite_count ?? 0) - (a.favorite_count ?? 0))
          .slice(0, 10);
      case 'new':
        // New releases
        return [...topCharts]
          .filter(app => app.isNewRelease)
          .sort((a, b) => {
            const aDate = new Date(a.releaseDate ?? a.createdAt);
            const bDate = new Date(b.releaseDate ?? b.createdAt);
            return bDate.getTime() - aDate.getTime();
          })
          .slice(0, 10);
      default:
        return topCharts.slice(0, 10);
    }
  };

  const getTabConfig = () => {
    const tabs = [
      {
        id: 'popular' as RankingType,
        label: 'Most Popular',
        icon: TrendingUp,
        description: 'By downloads and reviews',
        color: 'text-blue-600',
        bgColor: 'bg-blue-100',
      },
      {
        id: 'rated' as RankingType,
        label: 'Top Rated',
        icon: Star,
        description: 'Highest rated apps',
        color: 'text-yellow-600',
        bgColor: 'bg-yellow-100',
      },
      {
        id: 'featured' as RankingType,
        label: 'Featured',
        icon: Sparkles,
        description: "Editor's choice",
        color: 'text-purple-600',
        bgColor: 'bg-purple-100',
      },
      {
        id: 'new' as RankingType,
        label: 'New Releases',
        icon: Clock,
        description: 'Recently added',
        color: 'text-green-600',
        bgColor: 'bg-green-100',
      },
    ];
    return tabs;
  };

  const currentApps = getRankingData();
  const tabs = getTabConfig();
  const activeTabConfig = tabs.find(tab => tab.id === activeTab);

  return (
    <div className='w-full'>
      {/* Header */}
      <div className='flex items-center justify-between mb-8'>
        <div className='flex items-center space-x-4'>
          <div className='w-12 h-12 bg-gradient-to-r from-primary-500 to-primary-600 rounded-xl flex items-center justify-center'>
            {activeTabConfig && (
              <activeTabConfig.icon className='w-7 h-7 text-white' />
            )}
          </div>
          <div>
            <h2 className='text-3xl font-bold text-gray-900'>App Rankings</h2>
            <p className='text-lg text-gray-600'>
              {activeTabConfig?.description ?? 'Discover the best apps'}
            </p>
          </div>
        </div>
        <Link
          href='/top-charts'
          className='btn-secondary flex items-center space-x-2'
        >
          <span>View All Rankings</span>
          <TrendingUp className='w-4 h-4' />
        </Link>
      </div>

      {/* Tab Navigation */}
      <div className='mb-8'>
        <div className='border-b border-gray-200'>
          <nav
            className='-mb-px flex space-x-8 overflow-x-auto scrollbar-hide'
            aria-label='Tabs'
          >
            {tabs.map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`
                    group inline-flex items-center py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200
                    ${
                      activeTab === tab.id
                        ? 'border-primary-500 text-primary-600'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }
                  `}
                >
                  <div
                    className={`w-8 h-8 rounded-lg flex items-center justify-center mr-3 ${
                      activeTab === tab.id ? tab.bgColor : 'bg-gray-100'
                    }`}
                  >
                    <Icon
                      className={`w-4 h-4 ${
                        activeTab === tab.id ? tab.color : 'text-gray-500'
                      }`}
                    />
                  </div>
                  <div className='text-left'>
                    <div className='font-semibold'>{tab.label}</div>
                    <div className='text-xs text-gray-400'>
                      {tab.description}
                    </div>
                  </div>
                  {activeTab === tab.id && (
                    <div className='ml-2 w-2 h-2 bg-primary-500 rounded-full'></div>
                  )}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Ranking Content */}
      <div className='bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden'>
        <div className='p-6'>
          <div className='flex items-center justify-between mb-6'>
            <div className='flex items-center space-x-3'>
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center ${activeTabConfig?.bgColor}`}
              >
                {activeTabConfig && (
                  <activeTabConfig.icon
                    className={`w-6 h-6 ${activeTabConfig.color}`}
                  />
                )}
              </div>
              <div>
                <h3 className='text-xl font-bold text-gray-900'>
                  {activeTabConfig?.label}
                </h3>
                <p className='text-sm text-gray-600'>
                  {currentApps.length} apps
                </p>
              </div>
            </div>
          </div>

          <div className='space-y-2'>
            {currentApps.map((app, index) => (
              <div
                key={`ranking-${activeTab}-${app.id}`}
                className='flex items-center space-x-4 p-4 rounded-lg hover:bg-gray-50 transition-colors group border border-transparent hover:border-gray-200'
              >
                {/* Rank */}
                <div className='flex-shrink-0 w-10 h-10 flex items-center justify-center'>
                  {index < 3 ? (
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold ${
                        index === 0
                          ? 'bg-yellow-500'
                          : index === 1
                            ? 'bg-gray-400'
                            : 'bg-amber-600'
                      }`}
                    >
                      {index + 1}
                    </div>
                  ) : (
                    <span className='text-gray-500 font-semibold text-lg'>
                      {index + 1}
                    </span>
                  )}
                </div>

                {/* App Icon */}
                <div className='flex-shrink-0 w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center overflow-hidden'>
                  {app.images[0] && app.images[0].trim() ? (
                    <img
                      src={app.images[0]}
                      alt={app.name}
                      className='w-full h-full object-cover'
                    />
                  ) : (
                    <div className='w-10 h-10 bg-primary-100 rounded-xl flex items-center justify-center'>
                      <span className='text-primary-600 font-bold text-xl'>
                        {app.name.charAt(0)}
                      </span>
                    </div>
                  )}
                </div>

                {/* App Info */}
                <div className='flex-1 min-w-0'>
                  <h4 className='font-bold text-gray-900 truncate group-hover:text-primary-600 transition-colors text-lg'>
                    {app.name}
                  </h4>
                  <p className='text-gray-600 truncate'>{app.creator}</p>
                  <div className='flex items-center space-x-4 mt-1'>
                    <div className='flex items-center space-x-1'>
                      <Star className='w-4 h-4 text-yellow-500 fill-current' />
                      <span className='text-sm font-medium text-gray-700'>
                        {(app.rating ?? app.rating).toFixed(1)}
                      </span>
                    </div>
                    <div className='flex items-center space-x-1'>
                      <Heart className='w-4 h-4 text-gray-400' />
                      <span className='text-sm text-gray-500'>
                        {app.favorite_count?.toLocaleString() || 0} favorites
                      </span>
                    </div>
                    <span className='text-xs bg-green-100 text-green-800 px-2 py-1 rounded-full font-medium'>
                      Free
                    </span>
                  </div>
                </div>

                {/* Price */}
                <div className='flex-shrink-0 text-right'>
                  <div className='text-lg font-bold text-gray-900'>Free</div>
                </div>

                {/* Trend Indicator */}
                <div className='flex-shrink-0'>
                  {index < 3 ? (
                    <Award className='w-6 h-6 text-yellow-500' />
                  ) : (
                    <div className='w-3 h-3 bg-green-500 rounded-full'></div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Stats */}
        <div className='bg-gray-50 px-6 py-4 border-t border-gray-200'>
          <div className='grid grid-cols-4 gap-6 text-center'>
            <div>
              <div className='text-2xl font-bold text-gray-900'>
                {currentApps.length > 0
                  ? (
                      currentApps[0]?.rating ??
                      currentApps[0]?.rating ??
                      0
                    ).toFixed(1)
                  : '0.0'}
              </div>
              <div className='text-xs text-gray-600'>Top Rating</div>
            </div>
            <div>
              <div className='text-2xl font-bold text-gray-900'>
                {currentApps.length > 0
                  ? currentApps[0]?.favorite_count?.toLocaleString() || '0'
                  : '0'}
              </div>
              <div className='text-xs text-gray-600'>Most Favorites</div>
            </div>
            <div>
              <div className='text-2xl font-bold text-gray-900'>
                {currentApps.length}
              </div>
              <div className='text-xs text-gray-600'>Total Apps</div>
            </div>
            <div>
              <div className='text-2xl font-bold text-gray-900'>
                {currentApps
                  .reduce((sum, app) => sum + (app.favorite_count ?? 0), 0)
                  .toLocaleString()}
              </div>
              <div className='text-xs text-gray-600'>Total Favorites</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
