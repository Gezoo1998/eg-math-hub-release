import { NextRequest, NextResponse } from 'next/server';
import { readdir } from 'fs/promises';
import path from 'path';
import fs from 'fs';
import { getAllArticles } from '@/lib/markdown';

export async function DELETE(request: NextRequest) {
  try {
    const { categoryName } = await request.json();

    if (!categoryName) {
      return NextResponse.json(
        { error: 'Category name is required' },
        { status: 400 }
      );
    }

    // Check if any articles use this category
    const allArticles = getAllArticles();
    const articlesWithCategory = allArticles.filter(article => article.category === categoryName);

    if (articlesWithCategory.length > 0) {
      return NextResponse.json(
        { 
          error: `Cannot delete category "${categoryName}" because it contains ${articlesWithCategory.length} article(s). Please move or delete the articles first.`,
          articlesCount: articlesWithCategory.length
        },
        { status: 409 }
      );
    }

    // Remove the category from standalone categories if it exists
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
    
    // Remove the category from standalone categories
    const updatedCategories = standaloneCategories.filter(cat => cat !== categoryName);
    
    // Write back the updated categories
    try {
      fs.writeFileSync(categoriesFilePath, JSON.stringify(updatedCategories, null, 2));
    } catch (error) {
      console.error('Error writing categories.json:', error);
      return NextResponse.json(
        { error: 'Failed to update categories file' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Category "${categoryName}" deleted successfully.`,
      data: {
        categoryName,
        deletedArticles: 0
      }
    });

  } catch (error) {
    console.error('Category deletion error:', error);
    return NextResponse.json(
      { error: 'Failed to delete category' },
      { status: 500 }
    );
  }
}