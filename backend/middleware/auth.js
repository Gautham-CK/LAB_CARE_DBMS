
const { createClient } = require('@supabase/supabase-js');

async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.'
      });
    }

    const token = authHeader.substring(7);

    // Verify the Supabase access token
    const supabase = createClient(
      process.env.SUPABASE_URL,
      process.env.SUPABASE_ANON_KEY,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false
        }
      }
    );

    const {
      data: { user },
      error
    } = await supabase.auth.getUser(token);

    if (error || !user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid or expired authentication token.'
      });
    }

    // Fetch LabCare user profile
    const { data: profile, error: profileError } = await supabase
      .from('labcare_user')
      .select('user_id, name, email, role, department')
      .eq('auth_user_id', user.id)
      .single();

    if (profileError || !profile) {
      console.error('Profile lookup error:', profileError);

      return res.status(403).json({
        success: false,
        message: 'LabCare user profile not found.'
      });
    }

    req.authUser = user;
    req.user = profile;

    next();

  } catch (error) {
    console.error('Authentication error:', error.message);

    return res.status(500).json({
      success: false,
      message: 'Authentication failed.'
    });
  }
}

module.exports = verifyToken;
