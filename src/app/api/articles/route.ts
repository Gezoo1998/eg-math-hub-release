import { NextRequest, NextResponse } from 'next/server';
import { getAllArticles } from '@/lib/markdown';
import fs from 'fs';
import path from 'path';

export async function GET() {
  try {
    const articles = await getAllArticles();
    
    // Add actual file path information for each article
    const articlesWithPaths = articles.map(article => {
      // Try to find the actual file path
      const articlesDir = path.join(process.cwd(), 'content', 'articles');
      
      // First try direct path
      let actualPath = path.join(articlesDir, `${article.slug}.md`);
      let relativePath = `content/articles/${article.slug}.md`;
      
      if (!fs.existsSync(actualPath)) {
        // Try in category subdirectory
        const categoryPath = path.join(articlesDir, article.category, `${article.slug}.md`);
        if (fs.existsSync(categoryPath)) {
          actualPath = categoryPath;
          relativePath = `content/articles/${article.category}/${article.slug}.md`;
        } else {
          // Search for the file by scanning all markdown files
          const getAllMarkdownFiles = (dir: string): string[] => {
            const files: string[] = [];
            try {
              const items = fs.readdirSync(dir);
              for (const item of items) {
                const fullPath = path.join(dir, item);
                const stat = fs.statSync(fullPath);
                if (stat.isDirectory()) {
                  files.push(...getAllMarkdownFiles(fullPath));
                } else if (item.endsWith('.md')) {
                  files.push(fullPath);
                }
              }
            } catch (error) {
              console.error(`Error reading directory ${dir}:`, error);
            }
            return files;
          };
          
          const allFiles = getAllMarkdownFiles(articlesDir);
          const matchingFile = allFiles.find(filePath => {
            const relPath = path.relative(articlesDir, filePath);
            const fileSlug = relPath.replace(/\.md$/, '').replace(/\\/g, '/').replace(/\//g, '-');
            return fileSlug === article.slug;
          });
          
          if (matchingFile) {
            actualPath = matchingFile;
            relativePath = path.relative(process.cwd(), matchingFile).replace(/\\/g, '/');
          }
        }
      }
      
      return {
        ...article,
        filePath: relativePath,
        actualPath: actualPath
      };
    });

    return NextResponse.json({
      success: true,
      articles: articlesWithPaths
    }, {
      headers: {
        'Cache-Control': 'public, max-age=300, s-maxage=600, stale-while-revalidate=86400',
        'ETag': `"articles-${Date.now()}"`,
      }
    });
  } catch (error) {
    console.error('Error fetching articles:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch articles' },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const slug = searchParams.get('slug');
    const category = searchParams.get('category');

    if (!slug) {
      return NextResponse.json(
        { success: false, error: 'Slug is required' },
        { status: 400 }
      );
    }

    const articlesDir = path.join(process.cwd(), 'content', 'articles');
    let articlePath: string | null = null;

    // First try direct path
    let directPath = path.join(articlesDir, `${slug}.md`);
    if (fs.existsSync(directPath)) {
      articlePath = directPath;
    } else if (category) {
      // Try in category subdirectory
      const categoryPath = path.join(articlesDir, category, `${slug}.md`);
      if (fs.existsSync(categoryPath)) {
        articlePath = categoryPath;
      }
    }

    // If still not found, search all markdown files
    if (!articlePath) {
      const getAllMarkdownFiles = (dir: string): string[] => {
        const files: string[] = [];
        try {
          const items = fs.readdirSync(dir);
          for (const item of items) {
            const fullPath = path.join(dir, item);
            const stat = fs.statSync(fullPath);
            if (stat.isDirectory()) {
              files.push(...getAllMarkdownFiles(fullPath));
            } else if (item.endsWith('.md')) {
              files.push(fullPath);
            }
          }
        } catch (error) {
          console.error(`Error reading directory ${dir}:`, error);
        }
        return files;
      };

      const allFiles = getAllMarkdownFiles(articlesDir);
      const matchingFile = allFiles.find(filePath => {
        const relPath = path.relative(articlesDir, filePath);
        const fileSlug = relPath.replace(/\.md$/, '').replace(/\\/g, '/').replace(/\//g, '-');
        return fileSlug === slug;
      });

      if (matchingFile) {
        articlePath = matchingFile;
      }
    }
    
    // Check if file exists
    if (!articlePath || !fs.existsSync(articlePath)) {
      return NextResponse.json(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    // Delete the article file
    fs.unlinkSync(articlePath);

    // Also try to delete associated image if it exists
    const imagePath = path.join(process.cwd(), 'public', 'images', `${slug}.jpg`);
    if (fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }

    // Check for other image formats
    const imageExtensions = ['.png', '.jpeg', '.gif', '.webp'];
    imageExtensions.forEach(ext => {
      const imgPath = path.join(process.cwd(), 'public', 'images', `${slug}${ext}`);
      if (fs.existsSync(imgPath)) {
        fs.unlinkSync(imgPath);
      }
    });

    return NextResponse.json({
      success: true,
      message: 'Article deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting article:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete article' },
      { status: 500 }
    );
  }
}