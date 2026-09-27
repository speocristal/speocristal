CREATE OR REPLACE FUNCTION public.contact_mark_email_delivery(
  p_id bigint,
  p_sent boolean,
  p_error text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF p_sent THEN
    UPDATE public.contact_messages
    SET email_sent_at = now(), email_error = NULL
    WHERE id = p_id;
  ELSE
    UPDATE public.contact_messages
    SET email_error = left(coalesce(p_error, 'unknown'), 500)
    WHERE id = p_id;
  END IF;
END;
$$;

REVOKE ALL ON FUNCTION public.contact_mark_email_delivery(bigint, boolean, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.contact_mark_email_delivery(bigint, boolean, text) TO anon, authenticated;
