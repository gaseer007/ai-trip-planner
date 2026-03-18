-- TABLE: profiles
CREATE TABLE public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text,
  avatar_url text,
  trips_count int DEFAULT 0,
  streak_days int DEFAULT 0,
  last_trip_date date,
  created_at timestamptz DEFAULT now()
);

-- TABLE: itineraries
CREATE TABLE public.itineraries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  destination text NOT NULL,
  start_date date,
  end_date date,
  budget_total numeric(10,2),
  budget_spent numeric(10,2) DEFAULT 0,
  currency text DEFAULT 'USD',
  days jsonb NOT NULL,   -- array of DayPlan objects
  status text DEFAULT 'draft',  -- draft | active | completed
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- TABLE: saved_spots
CREATE TABLE public.saved_spots (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  itinerary_id uuid REFERENCES public.itineraries(id) ON DELETE SET NULL,
  name text NOT NULL,
  category text,   -- food | event | attraction | hidden_gem
  lat float8,
  lng float8,
  notes text,
  created_at timestamptz DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.itineraries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.saved_spots ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Users can view their own itineraries" ON public.itineraries FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own itineraries" ON public.itineraries FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own itineraries" ON public.itineraries FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own itineraries" ON public.itineraries FOR DELETE USING (auth.uid() = user_id);

CREATE POLICY "Users can view their own saved spots" ON public.saved_spots FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert their own saved spots" ON public.saved_spots FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update their own saved spots" ON public.saved_spots FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete their own saved spots" ON public.saved_spots FOR DELETE USING (auth.uid() = user_id);

-- Profile Trigger on Itinerary Completion
CREATE OR REPLACE FUNCTION public.handle_itinerary_completion()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.status = 'completed' AND OLD.status != 'completed' THEN
    UPDATE public.profiles
    SET 
      trips_count = trips_count + 1,
      streak_days = CASE
        WHEN last_trip_date = (CURRENT_DATE - INTERVAL '1 day')::date THEN streak_days + 1
        WHEN last_trip_date = CURRENT_DATE THEN streak_days
        ELSE 1
      END,
      last_trip_date = CURRENT_DATE
    WHERE id = NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_itinerary_completed
  AFTER UPDATE ON public.itineraries
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_itinerary_completion();

-- Handle user profile creation on auth.user created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.profiles (id, display_name, avatar_url)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();
