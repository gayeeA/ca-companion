-- One schedule row per flashcard.
create unique index if not exists revision_schedule_card_unique
  on public.revision_schedule(card_id) where card_id is not null;
