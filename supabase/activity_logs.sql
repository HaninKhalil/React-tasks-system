-- Create the activity_logs table
CREATE TABLE IF NOT EXISTS public.activity_logs (
    id UUID DEFAULT extensions.uuid_generate_v4() PRIMARY KEY,
    user_id UUID REFERENCES public.users(id) ON DELETE CASCADE,
    action_type TEXT NOT NULL,
    entity_type TEXT check (entity_type in ('task', 'project')),
    entity_id UUID NOT NULL,
    old_value TEXT,
    new_value TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index for faster querying by entity
CREATE INDEX IF NOT EXISTS activity_logs_entity_idx ON public.activity_logs(entity_type, entity_id);

-- Enable RLS
ALTER TABLE public.activity_logs ENABLE ROW LEVEL SECURITY;

-- Allow authenticated users to view logs
CREATE POLICY "Authenticated users can read logs"
    ON public.activity_logs
    FOR SELECT
    TO authenticated
    USING (true);

-- Allow authenticated users to insert their own logs
CREATE POLICY "Authenticated users can insert logs"
    ON public.activity_logs
    FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);
