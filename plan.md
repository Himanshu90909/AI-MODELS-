# Frontend continuation plan

## Project structure

- `client/src/pages/RagExperience.tsx` remains the stateful single-route application, owning sample-source search, local TXT previews, file selection, and transitions among the RAG assistant, document library, workflow reference, and new home/CrewAI views.
- `client/src/pages/CrewAIView.tsx` presents the attached CrewAI notebook's sequence and settings as a non-executing reference.
- `client/src/index.css` owns the shared responsive design system and the new screenshot-inspired home-screen styles.
- `client/public/manus-routes.json` continues to declare `/`; the new home view remains at this route, so no additional route is needed.

## Design direction

Use the supplied screenshot as the design reference: a warm, restrained desktop-assistant home with a slim window-like header, centered segmented navigation, generous negative space, an understated serif greeting, a large white composer card, and compact action chips. Keep existing branded green/graphite RAG screens intact after users enter a tool view; the landing page uses a softer ivory, charcoal, and muted terracotta accent. Use the app's real destinations—Chat, Agents, and Library—rather than implying unavailable Cowork, coding, or Drive integrations.

## Implementation approach

Make the home screen the initial view and wire its composer to the existing passage-matching preview. Connect the top tabs and action chips to the real RAG assistant, CrewAI reference, document library, and conceptual workflow. Preserve the current search/source disclaimers and file-handling limits. Add `CrewAI_Project.ipynb` as a sample document and add short quoted notebook-derived sample passages to the existing demo corpus. Present the CrewAI agents, expected outputs, settings, and source-path mismatch without running the notebook or exposing credential-related code. Update README and TODO, then commit and push the validated changes to the existing Manus main branch and the same user GitHub repository without rewriting history.
