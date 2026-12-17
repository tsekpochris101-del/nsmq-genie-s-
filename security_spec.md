# Security Specification — CTK NSMQ GENIUS Platform, Archive & Moderation

## 1. Data Invariants

1. **Identity & Verification Invariant**: Only authenticated users with verified emails (`request.auth != null && request.auth.token.email_verified == true`) can create, update, upvote, report forum content, or persist cloud contest attempts.
2. **Author & Owner Attribution Invariant**: Every `ForumTopic`, `ForumReply`, `TopicUpvote`, `ModerationReport`, and `ContestAttempt` binds its ownership field (`authorUid`, `uid`, `reporterUid`, or `ownerUid`) strictly to `request.auth.uid` on creation and preserves it immutably on updates.
3. **Zero Self-Assigned RBAC Invariant**: `users/{uid}` contains only `displayName`, `school`, and `updatedAt`. Role elevation is isolated to `/admins/{uid}`, writable solely by the bootstrapped administrator (`tsekpochris101@gmail.com` with `email_verified == true`).
4. **Master Gate & Thread State Invariant**: Replies cannot be created inside a non-existent, `locked`, or `hidden` topic unless executed by a verified moderator; `contestQuestions` require an existing parent document in `historicalContests`.
5. **Atomicity Invariant**: Creating a reply atomically increments the parent topic's `replyCount` via `getAfter()`; creating/deleting an upvote atomically increments/decrements the parent topic's `upvoteCount` via `getAfter()`.
6. **Terminal State Locking**: Once a `ModerationReport` moves from `pending` to `resolved` or `dismissed`, non-moderators cannot alter it. Once a `ContestAttempt` transitions to `completed`, it becomes immutable review history.
7. **Archive Verification Integrity**: Only verified administrators can import, approve, edit, or verify `historicalContests` and `contestQuestions`; deterministic composite IDs prevent duplicate imports.
8. **Server Timestamp Invariant**: `createdAt`, `updatedAt`, and `resolvedAt` must strictly equal `request.time`.

## 2. The "Dirty Dozen" Attack Payloads (Expected: `PERMISSION_DENIED`)

1. **Author Spoofing on Topic Create**: `authorUid: "other_user_uid"` when signed in as `user_a`.
2. **Shadow / Ghost Field Injection**: Adding `isVerified: true` or `role: "moderator"` to `/forumTopics/{id}`, `/historicalContests/{id}`, or `/contestQuestions/{id}`.
3. **Self-Pinning or Pre-Inflated Upvotes on Create**: Creating a topic with `isPinned: true` or `upvoteCount: 999`.
4. **Client-Forged Timestamp**: Submitting `createdAt: "2020-01-01T00:00:00Z"` instead of `request.time`.
5. **Path ID Poisoning (Denial of Wallet)**: Using a 300-character or special-character document ID like `../../admins/evil`.
6. **Orphan / Locked-Thread Reply or Orphan Question Injection**: Creating a reply under a `locked`/`hidden` topic or creating a `contestQuestions` doc referencing a nonexistent `contest_id`.
7. **Non-Atomic Counter Desync**: Creating a reply without incrementing the parent topic's `replyCount` in the same `WriteBatch`.
8. **Duplicate Upvote / Voter Spoofing**: Writing `/forumTopics/{topicId}/upvotes/victim_uid` while signed in as `attacker_uid`.
9. **Unauthorized Moderation or Archive Tampering**: Regular student updating `isPinned`, `verification_status`, or `approval_status` on forum or historical archive records.
10. **Self-Granting Admin Privileges**: Student writing `/admins/{request.auth.uid}` or adding `isAdmin: true` to `/users/{request.auth.uid}`.
11. **Unverified Admin Email Spoof**: Request with `email: "tsekpochris101@gmail.com"` where `email_verified == false`.
12. **Completed Attempt or Resolved Report Tampering**: Reopening a `completed` `ContestAttempt` or reading another student's `contestAttempts` or `forumReports`.
