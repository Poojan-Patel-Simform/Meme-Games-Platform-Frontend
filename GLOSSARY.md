# Meme & Game Platform

A web platform of memes and games. Every visitor must be signed in; people with the admin role also get a separate management dashboard.

## Language

**User**:
A person with an account on the platform. Every User has exactly one **Role**.
_Avoid_: Member, customer, account

**Role**:
What a **User** is allowed to do: either `user` or `admin`.
_Avoid_: Permission level, type

**Admin**:
A **User** whose **Role** is `admin`. Uses the **Admin Dashboard** to manage the platform and may also use the normal site.
_Avoid_: Superuser, moderator

**Normal User**:
A **User** whose **Role** is `user`. Sees only the normal site.
_Avoid_: Regular user, member

**Admin Dashboard**:
The separate interface, under its own URL prefix and shell, where an **Admin** manages the platform. Starts with managing **Users**.
_Avoid_: Back office, CMS

**Normal Site**:
The memes-and-games interface used by every **User**, including **Admins**.
_Avoid_: Public site, front office

## Access

**Session**:
A signed-in period for one **User** on one device, owned by the backend. A **User** can have several at once.
_Avoid_: Login, token

**Ban**:
A block on a **User** signing in, with an optional reason and expiry, set by an **Admin**.
_Avoid_: Suspension, disable

**Verified Email**:
An email address the **User** has confirmed via the emailed link. A **User** cannot sign in until it is verified.
_Avoid_: Activated account
