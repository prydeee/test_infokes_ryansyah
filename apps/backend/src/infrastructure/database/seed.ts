import { db } from '../config/database.config';
import { folders, files } from './schema';

async function seed() {
  try {
    console.log('🌱 Starting database seeding...');

    console.log('🧹 Clearing existing data...');
    await db.delete(files);
    await db.delete(folders);
    
    console.log('📁 Creating root folders...');
    const [root] = await db.insert(folders).values({ 
      name: 'Root',
      parentId: null 
    }).returning();
    
    if (!root) {
      throw new Error('Failed to create root folder');
    }
    
    console.log('📂 Creating main folders...');
    const [documents, pictures, videos, downloads] = await db.insert(folders).values([
      { name: 'Documents', parentId: root.id },
      { name: 'Pictures', parentId: root.id },
      { name: 'Videos', parentId: root.id },
      { name: 'Downloads', parentId: root.id },
    ]).returning();
    
    if (!documents || !pictures || !videos || !downloads) {
      throw new Error('Failed to create main folders');
    }
    
    console.log('📄 Creating Documents subfolders...');
    const [work, personal, projects] = await db.insert(folders).values([
      { name: 'Work', parentId: documents.id },
      { name: 'Personal', parentId: documents.id },
      { name: 'Projects', parentId: documents.id },
    ]).returning();
    
    console.log('🖼️  Creating Pictures subfolders...');
    const [vacation, family, wallpapers] = await db.insert(folders).values([
      { name: 'Vacation', parentId: pictures.id },
      { name: 'Family', parentId: pictures.id },
      { name: 'Wallpapers', parentId: pictures.id },
    ]).returning();
    
    if (work && projects) {
      console.log('📋 Creating nested folders...');
      const [reports, presentations] = await db.insert(folders).values([
        { name: 'Reports', parentId: work.id },
        { name: 'Presentations', parentId: work.id },
        { name: 'Web Apps', parentId: projects.id },
        { name: 'Mobile Apps', parentId: projects.id },
      ]).returning();
      
      if (reports) {
        await db.insert(folders).values([
          { name: '2024', parentId: reports.id },
          { name: '2025', parentId: reports.id },
        ]);
      }
    }
    
    console.log('📄 Creating files...');
    await db.insert(files).values([

      { name: 'README.txt', folderId: root.id },
      { name: 'config.json', folderId: root.id },
      
      { name: 'resume.pdf', folderId: documents.id },
      { name: 'cover-letter.docx', folderId: documents.id },
      
      ...(work ? [
        { name: 'Q4-report.xlsx', folderId: work.id },
        { name: 'meeting-notes.txt', folderId: work.id },
        { name: 'budget-2025.pdf', folderId: work.id },
      ] : []),
      
      ...(personal ? [
        { name: 'journal.txt', folderId: personal.id },
        { name: 'todo-list.md', folderId: personal.id },
      ] : []),
      
      { name: 'profile.jpg', folderId: pictures.id },
      { name: 'banner.png', folderId: pictures.id },
      
      ...(vacation ? [
        { name: 'beach-sunset.jpg', folderId: vacation.id },
        { name: 'mountain-view.jpg', folderId: vacation.id },
        { name: 'city-lights.jpg', folderId: vacation.id },
      ] : []),
      
      { name: 'tutorial.mp4', folderId: videos.id },
      { name: 'presentation-recording.mp4', folderId: videos.id },
      
      { name: 'installer.exe', folderId: downloads.id },
      { name: 'archive.zip', folderId: downloads.id },
      { name: 'dataset.csv', folderId: downloads.id },
    ]);
    
    const folderCount = await db.$count(folders);
    const fileCount = await db.$count(files);
    
    console.log('✅ Seeding completed successfully!');
    console.log(`📊 Statistics:`);
    console.log(`   - Folders created: ${folderCount}`);
    console.log(`   - Files created: ${fileCount}`);
    
  } catch (error) {
    console.error('❌ Seeding failed:', error);
    throw error;
  }
}

if (import.meta.main) {
  seed()
    .then(() => {
      console.log('👍 Seed script finished successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Seed script error:', error);
      process.exit(1);
    });
}

export { seed };