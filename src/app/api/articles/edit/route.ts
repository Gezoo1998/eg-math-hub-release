import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';

export async function PUT(request: NextRequest) {
  try {
    const formData = await request.formData();
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const excerpt = formData.get('excerpt') as string;
    const content = formData.get('content') as string;
    const originalSlug = formData.get('originalSlug') as string;
    const originalCategory = formData.get('originalCategory') as string;
    const imageFile = formData.get('image') as File | null;

    if (!originalSlug || !originalCategory) {
      return NextResponse.json(
        { success: false, error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Generate new slug from title (use original slug if title is empty)
    const newSlug = title ? title
      .toLowerCase()
      .replace(/[^a-z0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim() : originalSlug;

    const contentDir = path.join(process.cwd(), 'content', 'articles');
    const originalFilePath = path.join(contentDir, originalCategory, `${originalSlug}.md`);
    const newCategoryPath = category || originalCategory; // Use original category if category is empty
    const newFilePath = path.join(contentDir, newCategoryPath, `${newSlug}.md`);

    // Create new category directory if it doesn't exist
    const newCategoryDir = path.join(contentDir, newCategoryPath);
    if (!fs.existsSync(newCategoryDir)) {
      fs.mkdirSync(newCategoryDir, { recursive: true });
    }

    // Handle image upload if provided
    let imagePath = '';
    if (imageFile) {
      const imageExtension = path.extname(imageFile.name);
      const imageName = `${newSlug}${imageExtension}`;
      const imageDir = path.join(process.cwd(), 'public', 'images');
      
      if (!fs.existsSync(imageDir)) {
        fs.mkdirSync(imageDir, { recursive: true });
      }

      const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
      const fullImagePath = path.join(imageDir, imageName);
      fs.writeFileSync(fullImagePath, imageBuffer);
      imagePath = `/images/${imageName}`;

      // Remove old image if it exists and slug/category changed
      if (originalSlug !== newSlug || originalCategory !== newCategoryPath) {
        const oldImageExtensions = ['.jpg', '.jpeg', '.png', '.gif', '.webp'];
        oldImageExtensions.forEach(ext => {
          const oldImagePath = path.join(imageDir, `${originalSlug}${ext}`);
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        });
      }
    } else {
      // Keep existing image path if no new image uploaded
      if (fs.existsSync(originalFilePath)) {
        const existingContent = fs.readFileSync(originalFilePath, 'utf-8');
        const imageMatch = existingContent.match(/^image:\s*(.+)$/m);
        if (imageMatch) {
          imagePath = imageMatch[1];
          
          // If slug or category changed, move the image file
          if (originalSlug !== newSlug || originalCategory !== newCategoryPath) {
            const oldImageName = path.basename(imagePath);
            const imageExtension = path.extname(oldImageName);
            const newImageName = `${newSlug}${imageExtension}`;
            const oldImagePath = path.join(process.cwd(), 'public', imagePath.substring(1));
            const newImagePath = path.join(process.cwd(), 'public', 'images', newImageName);
            
            if (fs.existsSync(oldImagePath) && oldImageName !== newImageName) {
              fs.copyFileSync(oldImagePath, newImagePath);
              fs.unlinkSync(oldImagePath);
              imagePath = `/images/${newImageName}`;
            }
          }
        }
      }
    }

    // Get existing article data for fallback values
    let existingTitle = title;
    let existingCategory = newCategoryPath;
    let existingExcerpt = excerpt;
    let existingContent = content || '';

    if (fs.existsSync(originalFilePath)) {
      const existingFileContent = fs.readFileSync(originalFilePath, 'utf-8');
      const frontmatterMatch = existingFileContent.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
      
      if (frontmatterMatch) {
        const frontmatterText = frontmatterMatch[1];
        const bodyContent = frontmatterMatch[2];
        
        // Use existing values if new ones are empty
        if (!title) {
          const titleMatch = frontmatterText.match(/^title:\s*"(.+)"$/m);
          existingTitle = titleMatch ? titleMatch[1] : originalSlug;
        }
        
        if (!category) {
          const categoryMatch = frontmatterText.match(/^category:\s*"(.+)"$/m);
          existingCategory = categoryMatch ? categoryMatch[1] : originalCategory;
        }
        
        if (!excerpt) {
          const excerptMatch = frontmatterText.match(/^excerpt:\s*"(.+)"$/m);
          existingExcerpt = excerptMatch ? excerptMatch[1] : '';
        }
        
        if (!content) {
          existingContent = bodyContent;
        }
      }
    }

    // Create frontmatter
    const frontmatter = [
      '---',
      `title: "${existingTitle}"`,
      `category: "${existingCategory}"`,
      imagePath ? `image: "${imagePath}"` : null,
      `date: "${new Date().toISOString().split('T')[0]}"`,
      existingExcerpt ? `excerpt: "${existingExcerpt}"` : null,
      '---',
      ''
    ].filter(line => line !== null && line !== '').join('\n');

    // Combine frontmatter with content
    const fullContent = frontmatter + existingContent;

    // Write the new file
    fs.writeFileSync(newFilePath, fullContent, 'utf-8');

    // Remove old file if path changed
    if (originalFilePath !== newFilePath && fs.existsSync(originalFilePath)) {
      fs.unlinkSync(originalFilePath);
    }

    return NextResponse.json({
      success: true,
      message: 'Article updated successfully',
      slug: newSlug,
      category: existingCategory
    });

  } catch (error) {
    console.error('Error updating article:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update article' },
      { status: 500 }
    );
  }
}