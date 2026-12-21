// Supabase's anon key is public and is already used by the Worker for public
// blog reads. Keep a shared fallback so Cloudflare runtime secrets do not
// leave the Vite browser bundle without its build-time configuration.
export const SUPABASE_PUBLIC_URL = 'https://etwprdlmxirnuejxxuif.supabase.co';
export const SUPABASE_PUBLIC_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImV0d3ByZGxteGlybnVlanh4dWlmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODE0NDg0NjksImV4cCI6MjA5NzAyNDQ2OX0.l945seE7X0WOacouyhLZ7jrBKZ_pDjY9IGsUOIxQ4eo';
