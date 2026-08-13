ALTER TABLE public.quest_comments
ADD CONSTRAINT quest_comments_profile_fk FOREIGN KEY (user_id) REFERENCES public.profiles(id) ON DELETE CASCADE;