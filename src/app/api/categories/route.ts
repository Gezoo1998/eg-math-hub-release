import { NextRequest, NextResponse } from 'next/server';
import { getAllArticles } from '@/lib/markdown';
import fs from 'fs';
import path from 'path';

export async function POST(request: NextRequest) {
  try {
    const { categoryName } = await request.json();

    if (!categoryName || !categoryName.trim()) {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    const trimmedName = categoryName.trim();

    // Check if category already exists in the metadata or standalone categories
    const allArticles = getAllArticles();
    const existingCategories = Array.from(new Set(allArticles.map(article => article.category)));
    
    // Also check standalone categories
    const categoriesFilePath = path.join(process.cwd(), 'content', 'categories.json');
    let standaloneCategories: string[] = [];
    
    try {
      if (fs.existsSync(categoriesFilePath)) {
        const categoriesData = fs.readFileSync(categoriesFilePath, 'utf8');
        standaloneCategories = JSON.parse(categoriesData);
      }
    } catch (error) {
      console.error('Error reading categories.json:', error);
    }
    
    const allCategories = [...existingCategories, ...standaloneCategories];
    
    if (allCategories.includes(trimmedName)) {
      return NextResponse.json(
        { error: 'Category already exists' },
        { status: 409 }
      );
    }

    // Add the new category to standalone categories
    standaloneCategories.push(trimmedName);
    
    try {
      fs.writeFileSync(categoriesFilePath, JSON.stringify(standaloneCategories, null, 2));
    } catch (error) {
      console.error('Error writing categories.json:', error);
      return NextResponse.json(
        { error: 'Failed to save category' },
        { status: 500 }
      );
    }
    
    return NextResponse.json({
      success: true,
      message: 'Category created successfully and is now available for use.',
      data: {
        categoryName: trimmedName,
        sanitizedName: trimmedName.toLowerCase().replace(/[^a-z0-9\u0600-\u06FF\s-]/g, '').replace(/\s+/g, '-').trim()
      }
    });

  } catch (error) {
    console.error('Category creation error:', error);
    return NextResponse.json(
      { error: 'Failed to create category' },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const allArticles = getAllArticles();
    
    // Get categories from articles
    const categoryMap = new Map<string, number>();
    
    allArticles.forEach(article => {
      if (article.category) {
        categoryMap.set(article.category, (categoryMap.get(article.category) || 0) + 1);
      }
    });
    
    // Also get standalone categories
    const categoriesFilePath = path.join(process.cwd(), 'content', 'categories.json');
    let standaloneCategories: string[] = [];
    
    try {
      if (fs.existsSync(categoriesFilePath)) {
        const categoriesData = fs.readFileSync(categoriesFilePath, 'utf8');
        standaloneCategories = JSON.parse(categoriesData);
      }
    } catch (error) {
      console.error('Error reading categories.json:', error);
    }
    
    // Add standalone categories with 0 article count if they don't already exist
    standaloneCategories.forEach(category => {
      if (!categoryMap.has(category)) {
        categoryMap.set(category, 0);
      }
    });
    
    // Convert to array of objects with name and count
    const categories = Array.from(categoryMap.entries()).map(([name, count]) => ({
      name,
      articleCount: count
    }));
    
    // Sort by name
    categories.sort((a, b) => a.name.localeCompare(b.name));

    return NextResponse.json({
      success: true,
      categories
    }, {
      headers: {
        'Cache-Control': 'public, max-age=600, s-maxage=1200, stale-while-revalidate=86400',
        'ETag': `"categories-${Date.now()}"`,
      }
    });

  } catch (error) {
    console.error('Error fetching categories:', error);
    return NextResponse.json(
      { error: 'Failed to fetch categories' },
      { status: 500 }
    );
  }
}