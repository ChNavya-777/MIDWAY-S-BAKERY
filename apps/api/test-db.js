require('dotenv').config();
const { createClient } = require('@supabase/supabase-js');

const url = process.env.SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabase = createClient(url, key);

async function run() {
  try {
    const { data, error } = await supabase.from('admin_users').select('*');
    if (error) {
      console.error('admin_users select error:', error);
    } else {
      console.log('admin_users list:', data);
    }
  } catch (err) {
    console.error('Exception:', err);
  }
}

run();
