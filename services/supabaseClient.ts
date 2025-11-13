import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';

// IMPORTANT: Replace with your own Supabase project details.
// You can find these in your Supabase project settings under "API".
// Fix: Explicitly type Supabase credentials as strings to resolve the TypeScript literal type comparison error.
const supabaseUrl: string = 'https://mitsvojgpxtmtrdjscgc.supabase.co'; // e.g., 'https://xyz.supabase.co'
const supabaseAnonKey: string = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1pdHN2b2pncHh0bXRyZGpzY2djIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjI5NjU0NzYsImV4cCI6MjA3ODU0MTQ3Nn0.Vp9uqVPm67s09Eghw58zt7npvqIuJCFO5Aypz8N5mDo'; // e.g., 'ey...

let supabaseInstance: SupabaseClient;

if (supabaseUrl === 'YOUR_SUPABASE_URL' || supabaseAnonKey === 'YOUR_SUPABASE_ANON_KEY') {
    // This provides a helpful error message in the console if the user forgets to add their keys.
    console.error("Supabase URL and Anon Key are not configured. Please update them in 'services/supabaseClient.ts'");
    
    // Mock the client to prevent app crash and provide helpful errors during login attempts.
    const unconfiguredError = { 
        message: "Supabase client is not configured. Please add your URL and Key in services/supabaseClient.ts", 
        name: "UnconfiguredClient", 
        status: 500 
    };
    
    supabaseInstance = {
        auth: {
            getSession: async () => ({ data: { session: null }, error: null }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: () => {} } } }),
            signInWithPassword: async () => ({ data: { user: null, session: null }, error: unconfiguredError }),
            signOut: async () => ({ error: null }),
        },
        // Add other top-level properties here if your app uses them, e.g., from: () => ...
    } as any;

} else {
    supabaseInstance = createClient(supabaseUrl, supabaseAnonKey);
}

export const supabase = supabaseInstance;