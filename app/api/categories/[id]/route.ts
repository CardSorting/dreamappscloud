import { djangoApiClient } from '@/lib/djangoApiClient';
import { ensureArray } from '@/lib/jsonUtils';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get('page') || '1');
    const limit = parseInt(searchParams.get('limit') || '12');
    const rating = searchParams.get('rating');
    const sortBy = searchParams.get('sortBy') || 'popularity';
    const subcategory = searchParams.get('subcategory');
    const search = searchParams.get('search');

    // Get categories and models from Django API
    const [categoriesResponse, modelsResponse] = await Promise.all([
      djangoApiClient.getCategories(),
      djangoApiClient.getModels(),
    ]);

    if (
      !categoriesResponse.success ||
      !categoriesResponse.data ||
      !modelsResponse.success ||
      !modelsResponse.data
    ) {
      return NextResponse.json(
        { error: 'Failed to fetch data' },
        { status: 500 }
      );
    }

    // Find the category
    const category = categoriesResponse.data.find(cat => cat.id === id);
    if (!category) {
      return NextResponse.json(
        { error: 'Category not found' },
        { status: 404 }
      );
    }

    // Filter models by category
    let categoryModels = modelsResponse.data.filter(
      model => model.category?.name === category.name
    );

    // Rating filter
    if (rating) {
      const minRating = parseFloat(rating.replace('+', ''));
      categoryModels = categoryModels.filter(
        model => model.rating >= minRating
      );
    }

    // Search functionality
    if (search) {
      const searchLower = search.toLowerCase();
      categoryModels = categoryModels.filter(
        model =>
          model.name.toLowerCase().includes(searchLower) ||
          model.creator.toLowerCase().includes(searchLower) ||
          model.description.toLowerCase().includes(searchLower)
      );
    }

    // Subcategory filter (using tags for now)
    if (subcategory) {
      // This would need to be implemented based on your subcategory logic
      // For now, we'll skip this filter
    }

    // Apply sorting
    switch (sortBy) {
      case 'rating':
        categoryModels.sort((a, b) => b.rating - a.rating);
        break;
      case 'newest':
        categoryModels.sort(
          (a, b) =>
            new Date(b.release_date).getTime() -
            new Date(a.release_date).getTime()
        );
        break;
      case 'name':
        categoryModels.sort((a, b) => a.name.localeCompare(b.name));
        break;
      case 'trending':
        categoryModels.sort((a, b) => b.favorite_count - a.favorite_count);
        break;
      case 'downloads':
        categoryModels.sort((a, b) => b.favorite_count - a.favorite_count);
        break;
      default: // popularity
        categoryModels.sort((a, b) => b.favorite_count - a.favorite_count);
    }

    const total = categoryModels.length;

    // Apply pagination
    const offset = (page - 1) * limit;
    const paginatedModels = categoryModels.slice(offset, offset + limit);

    // Get featured apps (if any)
    const featuredAppsIds = ensureArray(category.featured_apps || []);
    const featuredApps =
      featuredAppsIds.length > 0
        ? modelsResponse.data.filter(model =>
            featuredAppsIds.includes(model.id)
          )
        : [];

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json({
      category,
      aiModels: paginatedModels,
      featuredApps,
      pagination: {
        currentPage: page,
        totalPages,
        totalItems: total,
        itemsPerPage: limit,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    console.error('Error fetching category:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
