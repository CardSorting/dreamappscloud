import Breadcrumb from '@/components/Breadcrumb';
import TabbedCategories from '@/components/TabbedCategories';
import { DjangoAIModel, DjangoCategory } from '@/lib/djangoSchema';

// Create a type that extends DjangoCategory but overrides featured_apps
type CategoryWithFeaturedApps = Omit<DjangoCategory, 'featured_apps'> & {
  featured_apps?: DjangoAIModel[];
};

export default async function CategoriesPage() {
  const categoriesResponse = await djangoApiClient.getCategories();
  const categories = categoriesResponse.success ? categoriesResponse.data : [];

  // Get featured apps for each category to show in carousels
  const categoriesWithFeatured: CategoryWithFeaturedApps[] = await Promise.all(
    categories.map(async category => {
      const modelsResponse = await djangoApiClient.getModels();
      const featuredApps = modelsResponse.success
        ? modelsResponse.data
            .filter(model => model.category === category.name)
            .slice(0, 8)
        : [];
      return {
        ...category,
        featured_apps: featuredApps.slice(0, 8),
      };
    })
  );

  // Sort categories by app count for better organization
  const sortedCategories = categoriesWithFeatured.sort(
    (a, b) => b.appCount - a.appCount
  );

  return (
    <div className='min-h-screen bg-gray-50'>
      {/* Breadcrumbs */}
      <div className='bg-white border-b border-gray-200'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
          <Breadcrumb
            items={[
              { label: 'Home', href: '/', icon: '🏠' },
              { label: 'Categories', current: true },
            ]}
          />
        </div>
      </div>

      {/* Hero Section */}
      <div className='bg-white shadow-sm border-b'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12'>
          <div className='text-center'>
            <h1 className='text-4xl font-bold text-gray-900 mb-4'>
              Browse by Category
            </h1>
            <p className='text-lg text-gray-600 max-w-2xl mx-auto'>
              Discover amazing apps organized by category. Switch between tabs
              to explore different app categories and their featured content.
            </p>
            <div className='mt-6 flex flex-wrap justify-center gap-4 text-sm text-gray-500'>
              <span className='flex items-center'>
                <span className='w-2 h-2 bg-green-500 rounded-full mr-2'></span>
                {categories
                  .reduce((sum, cat) => sum + cat.appCount, 0)
                  .toLocaleString()}{' '}
                Total Apps
              </span>
              <span className='flex items-center'>
                <span className='w-2 h-2 bg-blue-500 rounded-full mr-2'></span>
                {categories.length} Categories
              </span>
              <span className='flex items-center'>
                <span className='w-2 h-2 bg-purple-500 rounded-full mr-2'></span>
                Updated Daily
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabbed Categories Interface */}
      <TabbedCategories categories={sortedCategories} />
    </div>
  );
}
