CREATE OR REPLACE FUNCTION public.is_staff(_user_id uuid) RETURNS boolean
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role IN ('admin','operario'))
$$;
REVOKE EXECUTE ON FUNCTION public.is_staff(uuid) FROM public, anon;
GRANT EXECUTE ON FUNCTION public.is_staff(uuid) TO authenticated, service_role;

DROP POLICY IF EXISTS "read predios" ON public.predios;
CREATE POLICY "read predios" ON public.predios FOR SELECT TO authenticated USING ((select public.is_staff((select auth.uid()))));

DROP POLICY IF EXISTS "read lotes" ON public.lotes;
CREATE POLICY "read lotes" ON public.lotes FOR SELECT TO authenticated USING ((select public.is_staff((select auth.uid()))));

DROP POLICY IF EXISTS "read animales" ON public.animales;
DROP POLICY IF EXISTS "insert animales" ON public.animales;
DROP POLICY IF EXISTS "update animales" ON public.animales;
CREATE POLICY "read animales" ON public.animales FOR SELECT TO authenticated USING ((select public.is_staff((select auth.uid()))));
CREATE POLICY "insert animales" ON public.animales FOR INSERT TO authenticated WITH CHECK ((select public.is_staff((select auth.uid()))) AND created_by = (select auth.uid()));
CREATE POLICY "update animales" ON public.animales FOR UPDATE TO authenticated USING ((select public.is_staff((select auth.uid())))) WITH CHECK ((select public.is_staff((select auth.uid()))));

DROP POLICY IF EXISTS "insert huevos" ON public.produccion_huevos;
CREATE POLICY "insert huevos" ON public.produccion_huevos FOR INSERT TO authenticated WITH CHECK ((select public.is_staff((select auth.uid()))) AND created_by = (select auth.uid()));