import { djangoApiClient } from '@/lib/djangoApiClient';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const type = searchParams.get('type');
  const category = searchParams.get('category');
  const search = searchParams.get('search');
  const limit = searchParams.get('limit');
  const page = searchParams.get('page');
  const sort = searchParams.get('sort');

  try {
    // Return specific data types
    switch (type) {
      case 'featured':
        const featuredResponse = await djangoApiClient.getModels();
        if (featuredResponse.success && featuredResponse.data) {
          const featuredApps = featuredResponse.data
            .filter(model => model.is_featured)
            .sort((a, b) => b.favorite_count - a.favorite_count)
            .slice(0, 6);
          return NextResponse.json(featuredApps);
        }
        return NextResponse.json([]);

      case 'top-charts':
        const topChartsResponse = await djangoApiClient.getModels();
        if (topChartsResponse.success && topChartsResponse.data) {
          const topCharts = topChartsResponse.data
            .sort((a, b) => b.favorite_count - a.favorite_count)
            .slice(0, 10);
          return NextResponse.json(topCharts);
        }
        return NextResponse.json([]);

      case 'new-releases':
        const newReleasesResponse = await djangoApiClient.getModels();
        if (newReleasesResponse.success && newReleasesResponse.data) {
          const newReleases = newReleasesResponse.data
            .filter(model => model.is_new_release)
            .sort(
              (a, b) =>
                new Date(b.release_date).getTime() -
                new Date(a.release_date).getTime()
            )
            .slice(0, 8);
          return NextResponse.json(newReleases);
        }
        return NextResponse.json([]);

      case 'categories':
        const categoriesResponse = await djangoApiClient.getCategories();
        if (categoriesResponse.success && categoriesResponse.data) {
          return NextResponse.json(categoriesResponse.data);
        }
        return NextResponse.json([]);

      default:
        const modelsResponse = await djangoApiClient.getModels();
        if (!modelsResponse.success ?? !modelsResponse.data) {
          return NextResponse.json([]);
        }

        let models = modelsResponse.data;

        // Filter by category
        if (category) {
          models = models.filter(model => model.category?.name === category);
        }

        // Search functionality
        if (search) {
          const searchLower = search.toLowerCase();
          models = models.filter(
            model =>
              model.name.toLowerCase().includes(searchLower) ||
              model.creator.toLowerCase().includes(searchLower) ||
              model.category?.name.toLowerCase().includes(searchLower)
          );
        }

        // Apply sorting
        if (sort) {
          switch (sort) {
            case 'Most Popular':
              models.sort((a, b) => b.favorite_count - a.favorite_count);
              break;
            case 'Highest Rated':
              models.sort((a, b) => b.rating - a.rating);
              break;
            case 'Newest':
              models.sort(
                (a, b) =>
                  new Date(b.release_date).getTime() -
                  new Date(a.release_date).getTime()
              );
              break;
            default:
              models.sort((a, b) => b.favorite_count - a.favorite_count);
          }
        } else {
          models.sort((a, b) => b.favorite_count - a.favorite_count);
        }

        // Apply pagination
        const limitNum = limit ? parseInt(limit) : 20;
        const pageNum = page ? parseInt(page) : 1;
        const offset = (pageNum - 1) * limitNum;

        const paginatedModels = models.slice(offset, offset + limitNum);
        return NextResponse.json(paginatedModels);
    }
  } catch (error) {
    console.error('Error fetching apps:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
