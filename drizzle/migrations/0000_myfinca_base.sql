CREATE TYPE public.app_role AS ENUM ('admin','operario');
CREATE TABLE public.user_roles (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, role public.app_role NOT NULL, UNIQUE(user_id, role));
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role) RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$ SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;
CREATE POLICY "own roles" ON public.user_roles FOR SELECT TO authenticated USING (user_id = auth.uid() OR public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.handle_new_user_role() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN INSERT INTO public.user_roles(user_id, role) VALUES (NEW.id,'operario') ON CONFLICT DO NOTHING; RETURN NEW; END $$;
CREATE TRIGGER on_auth_user_created_role AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_role();

CREATE TABLE public.predios (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), nombre text NOT NULL, propietario text, area_ha numeric, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.lotes (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), predio_id uuid NOT NULL REFERENCES public.predios(id) ON DELETE CASCADE, nombre text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.animales (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), codigo text NOT NULL, nombre text, especie text NOT NULL DEFAULT 'bovino', raza text, sexo text, fecha_nacimiento date, propietario text, estado text NOT NULL DEFAULT 'activo', predio_id uuid REFERENCES public.predios(id) ON DELETE SET NULL, lote_id uuid REFERENCES public.lotes(id) ON DELETE SET NULL, peso_actual numeric, created_by uuid DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.produccion_huevos (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), fecha date NOT NULL DEFAULT current_date, cantidad integer NOT NULL DEFAULT 0, predio_id uuid REFERENCES public.predios(id) ON DELETE SET NULL, created_by uuid DEFAULT auth.uid(), created_at timestamptz NOT NULL DEFAULT now());

GRANT SELECT, INSERT, UPDATE, DELETE ON public.predios, public.lotes, public.animales, public.produccion_huevos TO authenticated;
GRANT ALL ON public.predios, public.lotes, public.animales, public.produccion_huevos TO service_role;
ALTER TABLE public.predios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lotes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.animales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.produccion_huevos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "read predios" ON public.predios FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin predios" ON public.predios FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "read lotes" ON public.lotes FOR SELECT TO authenticated USING (true);
CREATE POLICY "admin lotes" ON public.lotes FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "read animales" ON public.animales FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert animales" ON public.animales FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "update animales" ON public.animales FOR UPDATE TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "admin delete animales" ON public.animales FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "read huevos" ON public.produccion_huevos FOR SELECT TO authenticated USING (true);
CREATE POLICY "insert huevos" ON public.produccion_huevos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "admin manage huevos" ON public.produccion_huevos FOR DELETE TO authenticated USING (public.has_role(auth.uid(),'admin'));