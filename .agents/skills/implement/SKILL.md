---
name: implement
description: "Implement a piece of work based on a spec or set of tickets."
disable-model-invocation: true
---

Implement the work described by the user in the spec or tickets.

If the user passes a ticket reference, fetch it from the issue tracker and state its title before starting. If the reference is ambiguous, ask.

Call the Skill tool with "tdd" where possible, at pre-agreed seams.

Run typechecking regularly, single test files regularly, and the full test suite once at the end.

Once done, leave the work uncommitted. Call the Skill tool with "code-review" to review it, using `HEAD` as the fixed point (the diff is the uncommitted working tree, `git diff HEAD`).

Then stop. Summarise what changed and the review findings, and ask the user to review the code. Do not commit until the user says so. If they ask for changes, make them and repeat the review.

Once the user approves, commit your work to the current branch.
