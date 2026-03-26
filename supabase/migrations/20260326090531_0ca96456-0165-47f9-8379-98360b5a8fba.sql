
DROP POLICY "Anyone can insert enquiries" ON public.enquiries;

CREATE POLICY "Anyone can insert enquiries"
ON public.enquiries
FOR INSERT
TO public
WITH CHECK (
  status = 'new'::enquiry_status
  AND (notes IS NULL OR notes = '')
);
