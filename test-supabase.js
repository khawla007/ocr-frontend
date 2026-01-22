// Test Supabase Connection and Authentication
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = 'https://erofalybqrfetbxpmqwt.supabase.co';
const supabaseAnonKey = 'sb_publishable_gdVkGjk9phUvEwG0loHtKg_8mMeJ6Q2';

console.log('🔍 Testing Supabase Connection...');
console.log('URL:', supabaseUrl);
console.log('Key exists:', !!supabaseAnonKey);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('❌ Missing Supabase credentials');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function testSupabase() {
  try {
    console.log('\n📡 Testing basic connection...');

    // Test basic connection by trying to get auth configuration
    const { data, error } = await supabase.auth.getSession();

    if (error) {
      console.error('❌ Connection error:', error.message);
      return;
    }

    console.log('✅ Supabase connection successful');

    // Test if we can create a test user
    console.log('\n👤 Testing user creation...');
    const testEmail = `test${Date.now()}@example.com`;

    const { data: signUpData, error: signUpError } = await supabase.auth.signUp({
      email: testEmail,
      password: 'TestPassword123!',
      options: {
        data: {
          full_name: 'Test User',
          phone: '+919876543210'
        }
      }
    });

    if (signUpError) {
      console.error('❌ Signup error:', signUpError.message);
      if (signUpError.message.includes('already registered')) {
        console.log('ℹ️  This is expected if user already exists');
      }
    } else {
      console.log('✅ User creation test successful');
      console.log('User ID:', signUpData.user?.id);
      console.log('Email:', signUpData.user?.email);
    }

    // Test table access (try to query profiles)
    console.log('\n📊 Testing table access...');
    const { data: profilesData, error: profilesError } = await supabase
      .from('profiles')
      .select('*')
      .limit(1);

    if (profilesError) {
      console.log('⚠️  Profiles table access error:', profilesError.message);
      if (profilesError.message.includes('relation') && profilesError.message.includes('does not exist')) {
        console.log('ℹ️  Profiles table does not exist - may need to create');
      }
    } else {
      console.log('✅ Profiles table accessible');
      console.log('Sample profiles:', profilesData);
    }

    console.log('\n🎯 Supabase connection test completed');

  } catch (err) {
    console.error('❌ Unexpected error:', err.message);
  }
}

testSupabase();