ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'cliente';
DROP TRIGGER IF EXISTS on_auth_user_created_role ON auth.users;
CREATE OR REPLACE FUNCTION public.handle_new_user_role() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF lower(NEW.email) = 'crisamo1203@gmail.com' THEN
    INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id, 'admin') ON CONFLICT DO NOTHING;
  END IF;
  RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.handle_new_user_role() FROM public, anon, authenticated;
CREATE TRIGGER on_auth_user_created_owner_admin AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();
INSERT INTO public.user_roles(user_id, role) SELECT id, 'admin' FROM auth.users WHERE lower(email) = 'crisamo1203@gmail.com' ON CONFLICT DO NOTHING;
CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role::text IN ('admin','cliente'))
$$;
COMMENT ON TYPE public.app_role IS 'operario is DEPRECATED: replaced by cliente';
ALTER TABLE public.animales ADD COLUMN IF NOT EXISTS cantidad integer NOT NULL DEFAULT 1;
ALTER TABLE public.animales ADD COLUMN IF NOT EXISTS es_lote boolean NOT NULL DEFAULT false;
ALTER TABLE public.animales ADD CONSTRAINT animales_cantidad_pos CHECK (cantidad >= 1);