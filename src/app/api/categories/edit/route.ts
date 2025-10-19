import { NextRequest, NextResponse } from 'next/server';
import { readFile, writeFile, readdir } from 'fs/promises';
import path from 'path';
import matter from 'gray-matter';
import { existsSync } from 'fs';

export async function PUT(request: NextRequest) {
  try {
    const { oldName, newName } = await request.json();

    if (!oldName || !newName) {
      return NextResponse.json(
        { error: 'Both old and new category names are required' },
        { status: 400 }
      );
    }

    if (oldName === newName) {
      return NextResponse.json(
        { error: 'New category name must be different from the old one' },
        { status: 400 }
      );
    }

    const articlesDir = path.join(process.cwd(), 'content', 'articles');

    // Get all markdown files recursively
    const getAllMarkdownFiles = async (dir: string): Promise<string[]> => {
      const files: string[] = [];
      
      try {
        const items = await readdir(dir);
        
        for (const item of items) {
          const fullPath = path.join(dir, item);
          const stat = await import('fs').then(fs => fs.promises.stat(fullPath));
          
          if (stat.isDirectory()) {
            files.push(...await getAllMarkdownFiles(fullPath));
          } else if (item.endsWith('.md')) {
            files.push(fullPath);
          }
        }
      } catch (error) {
        console.error(`Error reading directory ${dir}:`, error);
      }
      
      return files;
    };

    const markdownFiles = await getAllMarkdownFiles(articlesDir);
    let updatedCount = 0;

    // Update all articles with the old category name
    for (const filePath of markdownFiles) {
      try {
        const fileContents = await readFile(filePath, 'utf8');
        const { data, content } = matter(fileContents);

        if (data.category === oldName) {
          // Update the category in frontmatter
          data.category = newName;
          
          // Reconstruct the file with updated frontmatter
          const updatedContent = matter.stringify(content, data);
          await writeFile(filePath, updatedContent, 'utf8');
          updatedCount++;
        }
      } catch (error) {
        console.error(`Error updating file ${filePath}:`, error);
      }
    }

    return NextResponse.json({
      success: true,
      message: `Category renamed successfully. Updated ${updatedCount} articles.`,
      data: {
        oldName,
        newName,
        updatedArticles: updatedCount
      }
    });

  } catch (error) {
    console.error('Category edit error:', error);
    return NextResponse.json(
      { error: 'Failed to edit category' },
      { status: 500 }
    );
  }
}