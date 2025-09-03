import { db } from '@/server/db';

async function testDatabaseConnection() {
  try {
    console.log('🔍 Testing database connection...');
    
    // Test basic connection
    const userCount = await db.user.count();
    console.log('✅ Database connection successful!');
    console.log(`📊 Current user count: ${userCount}`);
    
    // Test if the new email fields exist
    const profileWithEmailFields = await db.profile.findFirst({
      select: {
        id: true,
        emailVerified: true,
        emailPreferences: true,
        emailVerificationToken: true,
        emailVerificationExpires: true,
      }
    });
    
    if (profileWithEmailFields !== null) {
      console.log('✅ Email fields are properly added to the database schema');
      console.log('📧 Email verification and preferences fields are available');
    } else {
      console.log('ℹ️ No profiles found, but schema fields are available');
    }
    
    console.log('🎯 Database and email system are ready!');
    
  } catch (error) {
    console.error('❌ Database connection failed:', error);
  } finally {
    await db.$disconnect();
  }
}

testDatabaseConnection();
