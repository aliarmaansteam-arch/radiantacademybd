
-- =============================================
-- Migration 3: Storage Buckets
-- =============================================

-- Create storage buckets
INSERT INTO storage.buckets (id, name, public) VALUES
  ('admin-messages', 'admin-messages', true),
  ('course-images', 'course-images', true),
  ('avatars', 'avatars', true),
  ('materials', 'materials', false),
  ('notices', 'notices', true);

-- Storage policies: admin-messages bucket
CREATE POLICY "Anyone can read admin-messages" ON storage.objects FOR SELECT USING (bucket_id = 'admin-messages');
CREATE POLICY "Admins can upload admin-messages" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'admin-messages' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update admin-messages" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'admin-messages' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete admin-messages" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'admin-messages' AND public.has_role(auth.uid(), 'admin'));

-- Storage policies: course-images bucket
CREATE POLICY "Anyone can read course-images" ON storage.objects FOR SELECT USING (bucket_id = 'course-images');
CREATE POLICY "Admins can upload course-images" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'course-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update course-images" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'course-images' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete course-images" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'course-images' AND public.has_role(auth.uid(), 'admin'));

-- Storage policies: avatars bucket
CREATE POLICY "Anyone can read avatars" ON storage.objects FOR SELECT USING (bucket_id = 'avatars');
CREATE POLICY "Users can upload own avatar" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users can update own avatar" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);
CREATE POLICY "Users can delete own avatar" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'avatars' AND (storage.foldername(name))[1] = auth.uid()::text);

-- Storage policies: materials bucket (authenticated read)
CREATE POLICY "Authenticated can read materials" ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'materials');
CREATE POLICY "Admins can upload materials" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'materials' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update materials" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'materials' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete materials" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'materials' AND public.has_role(auth.uid(), 'admin'));

-- Storage policies: notices bucket
CREATE POLICY "Anyone can read notices files" ON storage.objects FOR SELECT USING (bucket_id = 'notices');
CREATE POLICY "Admins can upload notices" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'notices' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can update notices" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'notices' AND public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admins can delete notices" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'notices' AND public.has_role(auth.uid(), 'admin'));
