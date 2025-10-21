import { NextRequest, NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { existsSync } from 'fs';
import { withAuth } from '@/lib/auth';

export const POST = withAuth(async (request: NextRequest) => {
  try {
    const formData = await request.formData();
    
    const title = formData.get('title') as string;
    const category = formData.get('category') as string;
    const markdownFile = formData.get('markdownFile') as File;
    const imageFile = formData.get('imageFile') as File;

    if (!title || !category || !markdownFile) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Create directories if they don't exist
    const contentDir = path.join(process.cwd(), 'content', 'articles', category);
    const imagesDir = path.join(process.cwd(), 'public', 'images');

    if (!existsSync(contentDir)) {
      await mkdir(contentDir, { recursive: true });
    }
    if (!existsSync(imagesDir)) {
      await mkdir(imagesDir, { recursive: true });
    }

    // Generate filename from title
    const slug = title.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');

    // Handle image upload
    let imagePath = '/images/default-article.svg';
    if (imageFile && imageFile.size > 0) {
      const imageExtension = path.extname(imageFile.name);
      const imageName = `${slug}${imageExtension}`;
      const imageBuffer = Buffer.from(await imageFile.arrayBuffer());
      
      await writeFile(path.join(imagesDir, imageName), imageBuffer);
      imagePath = `/images/${imageName}`;
    }

    // Process markdown content
    const markdownContent = await markdownFile.text();
    
    // Extract or add frontmatter
    let processedContent = markdownContent;
    if (!markdownContent.startsWith('---')) {
      // Add frontmatter if it doesn't exist
      const frontmatter = `---
title: "${title}"
category: "${category}"
image: "${imagePath}"
date: "${new Date().toISOString().split('T')[0]}"
excerpt: "Auto-generated excerpt for ${title}"
tags: ["${category}"]
---

`;
      processedContent = frontmatter + markdownContent;
    } else {
      // Update existing frontmatter
      const frontmatterEnd = markdownContent.indexOf('---', 3);
      if (frontmatterEnd !== -1) {
        let frontmatter = markdownContent.substring(3, frontmatterEnd);
        const content = markdownContent.substring(frontmatterEnd + 3);
        
        // Update image path in frontmatter
        if (frontmatter.includes('image:')) {
          frontmatter = frontmatter.replace(/image:\s*"[^"]*"/, `image: "${imagePath}"`);
        } else {
          frontmatter += `\nimage: "${imagePath}"`;
        }
        
        processedContent = `---${frontmatter}---${content}`;
      }
    }

    // Save markdown file
    const markdownPath = path.join(contentDir, `${slug}.md`);
    await writeFile(markdownPath, processedContent);

    return NextResponse.json({
      success: true,
      message: 'Article uploaded successfully',
      data: {
        slug,
        title,
        category,
        imagePath,
        markdownPath: `content/articles/${category}/${slug}.md`
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json(
      { error: 'Failed to upload article' },
      { status: 500 }
    );
  }
});