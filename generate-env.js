const bcrypt = require('bcryptjs');
const crypto = require('crypto');

console.log('🔐 Generating secure credentials for your Math Hub...\n');

// Generate JWT Secret
const jwtSecret = crypto.randomBytes(64).toString('hex');
console.log('JWT_SECRET=' + jwtSecret);

// Generate password hash for default password "admin123"
const defaultPassword = 'admin123';
const passwordHash = bcrypt.hashSync(defaultPassword, 10);
console.log('ADMIN_USERNAME=admin');
console.log('ADMIN_PASSWORD_HASH=' + passwordHash);

console.log('\n📋 Copy these environment variables to your Vercel dashboard:');
console.log('   Settings → Environment Variables\n');

console.log('⚠️  IMPORTANT: Change the default password after first login!');
console.log('   Default credentials: admin / admin123');