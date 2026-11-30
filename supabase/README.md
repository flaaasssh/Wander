# Supabase foundations for WANDER

The migrations in this folder are **proposals** until applied and tested against a real Supabase project. Adding these files to GitHub does not deploy a database or enable cloud accounts.

Run in a disposable Supabase project first. This migration creates private user profile, saved-place, collection and source-link tables with owner-only row-level security. Trip collaboration requires a separate permissions model with memberships/invitations and is deliberately not enabled here.

Review RLS, constraints, Postgres privileges and performance before launching to public users. Do not run development/reset commands against production databases.
