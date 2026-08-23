# PROMPTS.md

This file exists to satisfy the kata's requirement:

> A root PROMPTS.md containing your raw, unedited AI chat logs or public
> chat links (no AI-generated summaries).

## What this file is (and isn't)

This is **not** the raw chat log itself. An AI assistant cannot generate
its own "unedited" transcript for you to submit as evidence — by
definition, that transcript has to be the actual conversation history,
exported or linked exactly as it happened, not a document written
after the fact (however accurate). What follows is guidance on where
to get the real thing and how to attach it.

## How to get your actual raw log

If this project was generated in a chat interface (e.g. ChatGPT),
that conversation **is** your raw AI chat log:

- Most chat platforms offer a way to export or share a conversation
  (a "share link," a JSON/Markdown export, or a copy-paste of the full
  thread). Use whatever your platform provides.
- Replace the contents of this file with that export, or with a public
  link to the shared conversation — verbatim, unedited, not summarized.
- If you used more than one AI tool or session (e.g. one chat to
  scaffold the backend, another to debug the frontend), include all of
  them, each clearly labeled with the tool name and date.

## What NOT to do

- Do not paste a summary of what you asked the AI to do — the kata
  explicitly asks for the raw log, not a description of it.
- Do not edit the transcript to remove false starts, mistakes, or
  back-and-forth debugging — that back-and-forth is exactly what an
  interviewer reviewing this is looking for.
- Do not fabricate a conversation that didn't happen.

## Reviewer's responsibility (yours)

Per the assignment's honesty requirements, restated from the README:

- **Do not claim "all tests pass" unless you have actually run
  `npm test` in `backend/` against a real PostgreSQL database and seen
  it pass.** Fill in [`TEST_REPORT.md`](./TEST_REPORT.md) with the real
  output.
- **Do not claim "the application works" unless you have actually run
  it** (`npm run dev` in both `backend/` and `frontend/`, with
  PostgreSQL running and the schema applied) and clicked through it.
- The distributed ZIP does not include a `.git` directory, so no commit history or co-author trailers can be verified from this archive. When you create commits from this project, follow the assignment's required AI co-authorship trailer for commits that use AI assistance.
