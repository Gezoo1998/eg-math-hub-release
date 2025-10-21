import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const params = await context.params;
  try {
    const { searchParams } = new URL(request.url);
    const category = searchParams.get('category');
    const slug = params.slug;

    if (!category || !slug) {
      return NextResponse.json(
        { success: false, error: 'Category and slug are required' },
        { status: 400 }
      );
    }

    const filePath = path.join(process.cwd(), 'content', 'articles', category, `${slug}.md`);
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json(
        { success: false, error: 'Article not found' },
        { status: 404 }
      );
    }

    const content = fs.readFileSync(filePath, 'utf-8');
    
    return new NextResponse(content, {
      headers: {
        'Content-Type': 'text/plain',
        'Cache-Control': 'public, max-age=3600, s-maxage=7200, stale-while-revalidate=86400',
        'ETag': `"article-${slug}-${Date.now()}"`,
      },
    });

  } catch (error) {
    console.error('Error fetching article:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch article' },
      { status: 500 }
    );
  }
}