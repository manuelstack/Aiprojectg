-- Add admin role to profiles table
ALTER TABLE public.profiles ADD COLUMN is_admin BOOLEAN NOT NULL DEFAULT false;

-- Create policy for admin access to all profiles
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND is_admin = true
  )
);

-- Create policy for admin access to all projects
CREATE POLICY "Admins can view all projects"
ON public.projects FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND is_admin = true
  )
);

-- Create policy for admin access to all rate limits
CREATE POLICY "Admins can view all rate limits"
ON public.rate_limits FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM public.profiles
    WHERE user_id = auth.uid() AND is_admin = true
  )
);

-- Function to get admin stats (for admin dashboard)
CREATE OR REPLACE FUNCTION public.get_admin_stats()
RETURNS TABLE (
  total_users BIGINT,
  total_projects BIGINT,
  total_generations BIGINT,
  active_users_today BIGINT
)
LANGUAGE plpgsql
SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    (SELECT COUNT(*) FROM profiles) as total_users,
    (SELECT COUNT(*) FROM projects) as total_projects,
    (SELECT COALESCE(SUM(generation_count), 0) FROM rate_limits) as total_generations,
    (SELECT COUNT(DISTINCT user_id) FROM projects WHERE created_at >= CURRENT_DATE) as active_users_today;
END;
$$;
