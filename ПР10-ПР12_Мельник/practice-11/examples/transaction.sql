SELECT completed AS before FROM public.tasks WHERE id = 4;
BEGIN;
UPDATE public.tasks SET completed = true WHERE id = 4;
SELECT completed AS inside FROM public.tasks WHERE id = 4;
ROLLBACK;
SELECT completed AS after FROM public.tasks WHERE id = 4;
