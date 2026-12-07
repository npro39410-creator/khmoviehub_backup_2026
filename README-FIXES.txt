KhMovieHub — FULL FIXED CODE (2026-12-06)
==========================================
Replace your files with these exact names:
  index.html, movie.html, tvshows.html, watch.html, profile.html,
  index_admin_2026_security.html (unchanged — it was the source of truth)
Publish firebase-rules.json in Firebase Console > Realtime Database > Rules.

WHAT WAS BROKEN / FIXED
1) THE 0/0 TRAILER BUG (index.html, end-of-file "account access" script):
   It wrapped loadTrailersFromFirebase() and refused to run unless
   window.currentUser existed. currentUser is declared with `let`, and let
   variables are never on window — so the check was ALWAYS false, trailers
   were always emptied, even the fallback list. Fixed: public browsing
   loads trailers; only the ban check gates an account.
2) SPLIT DATABASE: Admin uses a HARDCODED Firebase config (streamwave-kh).
   Every other page fetched config from /api/config/firebase (different
   source, fails on localhost). All pages now embed Admin's exact config.
3) TRAILER SHAPE: Admin saves an array (Firebase stores it as an object
   with numeric keys) and fields can be url/videoUrl, desc/description.
   Loader now normalizes all of it, keeps order, and uses a LIVE
   .on('value') listener — Admin Add/Edit/Delete shows on the homepage
   with no refresh. Empty DB still shows the 5 fallback trailers.
4) PROFILE (profile.html): .set() profile writes changed to .update()
   (no more wiping badges/watch history), and achievement-badge counts
   (comments/watchlist) are real instead of hardcoded 0.
5) RULES (firebase-rules.json): owner no longer needs an admins record
   to save; normal users can write their OWN name/email/photo/bio/
   watchHistory/watchlist, but can never set banned/role/isAdmin or
   award themselves badges (validation-enforced). Comments rules now
   match the real comments/{movieId}/{commentId} structure, and
   bannedUsers / adminAudit / adminNotifications nodes exist.

TESTED: every inline <script> in all 6 files passes node --check;
trailer loader unit-tested with Admin-shaped data (numeric-key object,
videoUrl field, empty node, plain array).

UPDATE v2 (2026-12-06, later):
6) watch.html DELETE DIALOG redesigned: native confirm() replaced with a
   KhMovieHub modal — glass backdrop, glowing trash icon, comment preview,
   reply-count warning ("and its N replies"), Cancel / Delete buttons,
   Esc / backdrop-click to cancel, Enter to confirm, spinner while deleting.
7) YOUTUBE ERROR 153 ("Video unavailable / Watch on YouTube"):
   watch.html's anti-ad shield forced EVERY iframe to
   referrerpolicy="no-referrer" + sandbox. YouTube refuses to play
   embeds with no Referer (Error 153). Shield now exempts youtube.com /
   youtube-nocookie.com iframes (keeps strict-origin Referer, no sandbox),
   embed URLs carry playsinline + origin, enablejsapi dropped on index.
   NOTE: if ONE specific video still shows Error 153 after this, that
   video's owner disabled embedding — use the official studio trailer
   (or the "Watch it on YouTube" link now under the homepage player).

UPDATE v3 (2026-12-06, later):
8) ADMIN — User Badge Management rebuilt (v2): searchable user list with
   avatars + badge counts, click a badge to give / take it back (owned =
   green check), stats row, badge packs (Starter / VIP / Staff / ALL),
   bulk assign/remove via user checkboxes, UNDO bar, recent-activity feed,
   Add User + Create Custom Badge forms (no more prompt() popups).
   Bugs fixed: assigning no longer reloads and jumps you to the first
   user; badge writes now touch ONLY users/{uid}/badges (v1 rewrote every
   user); object-shaped badge lists are normalized instead of wiped.
   Custom badges save to Firebase /badgeCatalog — RE-PUBLISH
   firebase-rules.json (it now includes badgeCatalog) or creating custom
   badges will be denied. profile.html also renders custom badges now.

UPDATE v4 (2026-12-06, later):
9) ADMIN — Badge Management SIMPLIFIED (v3): user said v2 had too much
   going on. Now it is just two steps: 1) pick a user (big searchable
   rows, selected user marked EDITING), 2) tap badges on/off (gray +
   dashed = off, full color + green check = on). Big tap targets,
   "Editing:" header so you never badge the wrong person. Undo kept.
   Add User / New Badge / Remove-all tucked into 3 small text buttons
   at the bottom. Same safe writes (users/{uid}/badges only).

UPDATE v5 (2026-12-06, later):
10) ADMIN — NEW PAGE: 💬 Comments (Comment Moderation). Sidebar item with
    a live count pill. Every comment on the site in one simple list:
    search by text / person / movie, movie title links to the watch
    page, Delete button (removes the comment + its replies, with Undo),
    Ban user / Unban buttons (writes bannedUsers/{uid} + user flags —
    the site's existing ban gate picks it up). Stats line on top.

UPDATE v6 (2026-12-06, later):
11) ANNOUNCEMENT BANNER: new "Banner" page in Admin — write a message,
    pick a color (Hot / Info / Good / Warning), live preview, Turn ON /
    OFF. Saved to settings/announcement. All 5 public pages (index,
    movie, tvshows, watch, profile) listen live and show the bar at the
    very top instantly; visitors can dismiss it (a NEW announcement
    reappears even for people who dismissed the old one).

UPDATE v7 (2026-12-06, later):
12) AUTO-BADGE RULES: new "Auto-Badges" page in Admin. Rules are plain
    sentences — "When [Comments posted] reaches [10] → give [Critic]" —
    with on/off switches. Metrics: comments posted, movies watched,
    days as member. Press "Run now" to scan every user and grant what
    they earned (grants only, never removes). Optional: auto-run each
    time the Dashboard opens. Rules live at settings/autoBadges.
    Defaults: 10 comments→Critic, 50→Legend, 25 watched→Watcher,
    100 watched→Gold, 30 days→Pioneer.

UPDATE v8 (2026-12-06, later):
13) VISITOR STATS: new "Stats" page in Admin — Online now (live),
    visits today / yesterday / 7d / 30d / all-time, 14-day bar chart,
    today's page breakdown, Top 5 most-watched movies. A tiny tracker
    on all 5 public pages counts one visit per person per page per
    session into stats/daily/{date}, keeps a presence heartbeat in
    stats/online, and now also increments movies/{id}/views on the
    watch page (views were never counted before, so the dashboard
    leaderboard was always wrong). RE-PUBLISH firebase-rules.json —
    it adds the stats node (public can only bump counters, only
    owner/admins can read them). Counting starts from install day.

UPDATE v9 (2026-12-06, later) — FOUR new features:
14) 🔔 ADMIN NOTIFICATIONS: bell in the admin top bar with live unread
    count + dropdown. New comment/reply (watch page), new user
    (index/profile signup), new movie request, and bans (from Comment
    Moderation) all push to adminNotifications. Click one to jump to
    the right page. Rules now let signed-in users CREATE notifications
    (append-only, read:false) — admins alone can read/edit them.
15) 🖼️ BROKEN POSTER CHECKER: Admin > Poster Checker scans every
    poster/backdrop/thumbnail with real image loads and lists only
    the broken ones with a "Fix it" button into the editor.
16) 🎬 BULK CATEGORY: Content Manager already had bulk delete +
    visibility; added the missing bulk "Set category" (tick rows,
    pick category, Apply).
17) 📥 MOVIE REQUESTS: floating "Request a movie" button on index /
    movie / tvshows (sign-in required) → requests node → Admin >
    Requests page (search, mark Done, reopen, delete, sidebar count).
    Rules: visitors can only CREATE pending requests; admins manage.
    RE-PUBLISH firebase-rules.json for 14 + 17 to work.

UPDATE v10 (2026-12-06, later) — FOUR more features:
18) 👑 ADMIN TEAM: sidebar "Team" — add admins by UID, set role
    (Editor/Admin/Owner), pause access with a switch, remove. Writes
    admins/{uid}; the security rules only let the OWNER account
    change the team, everyone else gets a clear error toast.
19) 🌟 FEATURED MOVIES: sidebar "Featured" — tap posters to feature;
    the list is saved to settings/featured and the homepage hero
    image becomes a rotating spotlight of your picks (click = watch).
20) 📆 SCHEDULED PUBLISHING: Add/Edit form has a "Release schedule"
    date-time field → saves publishAt. All site pages hide titles
    whose publishAt is in the future; the watch page shows a
    "premieres on …" notice for direct links. The content table
    shows an ⏰ badge with the release date. It publishes itself
    when the time arrives — the pages just stop hiding it.
21) 🔐 SECURITY CENTER: sidebar "Security" — every banned user
    (from bannedUsers + flagged accounts) with 1-click Unban, plus
    the adminAudit trail (newest 40, from Firebase).

UPDATE v11 (2026-12-06, later) — three fixes:
22) TRAILERS Error 153: verified live — the video IS embeddable and
    plays fine in a clean browser; the 153 in the owner's browser is
    caused by a privacy/ad-block extension stripping the Referer.
    Homepage trailer is now CLICK-TO-PLAY: a thumbnail + play button
    shows first, the YouTube iframe loads only on a real click, which
    that class of extension can't break. NOTE: the database holds
    exactly ONE trailer, so the counter honestly reads 1 / 1 — add
    more in Admin > Trailers Manager.
23) "Request a movie" REMOVED from the site (button + popup deleted
    from index/movie/tvshows at the owner's request). The admin
    Requests page stays but will receive nothing new.
24) WATCH user card now shows the VIEWED user's badges (it only
    showed name + Member ID before). Loads users/{uid}/badges for
    the person you clicked, incl. custom badges from badgeCatalog.

UPDATE v12 (2026-12-06) — two more features (round 4 picks):
25) 🔗 BROKEN VIDEO CHECKER: sidebar "Video Checker" — tests every
    server link (videoUrl..5) of every movie + every TV episode
    link (seasons → url..5). YouTube links verified via oEmbed
    (thumbnail fallback); other hosts get a no-cors ping (any
    response = alive). Lists only dead links with a Fix-it button.
26) 🎨 SITE SETTINGS: sidebar "Site Settings" — site name, logo
    image URL and accent color saved to settings/site; a listener
    snippet on all 5 public pages applies it live (header logo,
    tab title, favicon, theme color variables). Reset button
    restores the default look. No rules change needed.

UPDATE v13 (2026-12-06) — round 5 pick:
27) 🔧 MAINTENANCE MODE: a card at the top of Site Settings —
    switch + visitor message, saved to settings/maintenance. All
    5 public pages listen live: when ON, logged-out visitors get a
    full-screen "We'll be right back 🚧" screen with your message;
    the owner and active admins (signed in) browse normally and
    see a small "Maintenance ON" pill instead. The screen has an
    "I'm an admin — let me in" button that dismisses it for the
    session so an admin can reach the sign-in. No rules change.

UPDATE v14 (2026-12-06) — ALL FOUR round-6 features:
28) ⚡ SMART IMPORT: a search box at the top of the Add/Edit form.
    Search TMDB, SEE the results as poster cards (title, year,
    rating, movie/TV), tap the right one — the form fills itself
    (title, type, year, rating, genres, categories, description,
    poster) using the admin's existing TMDB key + fill pipeline.
    Fixes the old auto-fill's flaw: it silently grabbed result #1,
    wrong for remakes and same-name movies.
29) 🧹 DUPLICATE FINDER: sidebar "Duplicates" — groups titles by
    same name+year+type or identical video URL; oldest copy is
    KEEP, copies delete with a two-tap confirm.
30) 🐛 VIEWER REPORTS: "Report a problem" button on the watch
    page (next to Share) — signed-in viewers pick a reason + note;
    reports land in the admin "Reports" page (open-count pill in
    the sidebar), ping the notification bell, and each report has
    a "Fix movie" jump button. NEEDS the updated firebase-rules
    re-published (new reports node).
31) 🏷️ CATEGORY MANAGER: added to the existing Categories page —
    per-category title counts, Rename (updates every movie),
    Merge into another category, Delete (strips from all movies).

UPDATE v15 (2026-12-06):
32) 🎬 EMBEDMASTER AUTO-LINKS: whenever TMDB knows the ID —
    Smart Import pick or the type-ahead auto-fill — Server 1–5
    fill themselves with https://embedmaster.link/movie/{id}
    (or /tv/{id} for shows). Only empty fields or fields holding
    an auto link (vidfast/embedmaster) are replaced; a hand-typed
    custom URL is never overwritten. There's also a manual row in
    the Video URLs section: paste any TMDB/IMDb ID → "Fill all
    servers". TV episode links still live in the season editor.

UPDATE v16 (2026-12-06):
33) 🎬 WATCH PAGE REDESIGN — a pure override layer (no original
    code, ids or handlers touched, so servers/episodes/subtitles/
    comments/reports all work as before):
    • Ambient cinema glow: the movie's own backdrop, blurred and
      darkened, fills the page background.
    • Player: wider (1280px), rounded 22px, deep shadow + violet
      glow ring, gentle rise-in animation.
    • Info / Episodes / Comments / You-Might-Like are now frosted
      glass cards floating over the ambient backdrop.
    • Server dropdown replaced visually by tappable server pills
      (the real <select> still runs everything underneath; pills
      mirror its active/disabled states).
    • NEW Theater button: widens the player to near-full width.
    • Meta info as chips, pill comment box, episode rows with a
      glowing active state, recommendation cards with zoom hover.
    • Mobile-tuned + respects reduced-motion settings.

UPDATE v17 (2026-12-06):
34) 🎨 LISTING PAGES REDESIGN (index / movie / tvshows) — same
    safe override-layer method as the watch redesign: layered
    aurora background, glass navbar with glowing search, floating
    hero visual with glow (homepage), cinematic trailer frame,
    pill category tabs + filter selects, and fully restyled movie
    cards: lift-and-glow hover, poster zoom, a gradient play disc
    that pops in on hover, glass badges, gold 4K chip, gradient
    Watch buttons, glowing resume progress bars. No render code,
    ids or handlers changed — search, filters, star ratings and
    card clicks all work as before. Mobile + reduced-motion safe.

35. PROFILE REDESIGN + 8 NEW THEMES (v18, profile.html only): pure override
    layer like v16/v17 — animated aurora tint in the ACTIVE theme's colors,
    deep-glass profile card with accent glow rim + entrance animation, banner
    light-sheen sweep + pulsing moon halo, avatar halo is now a ROTATING
    conic gradient in the theme colors, username in gradient text, pill
    buttons with glow + lift, badge tiles and history posters pop on hover,
    settings rows highlight on hover, themed scrollbar + focus rings. PLUS 8
    new themes wired into the existing theme system (CSS vars, orbs,
    particles, picker dots, dropdown, THEMES registry) — 20 total now:
    Royal Gold 👑, Dracula 🧛, Vaporwave 🌴, Emerald 💎, Midnight 🌙,
    Rose Gold 🌹, Monochrome ⚪, Toxic Lab ☣️. The theme picker is now a
    2-column gallery so all 20 are easy to browse. No rules change.

36. SITE-WIDE THEMES (v19, index/movie/tvshows + profile boot): all 20
    profile themes now work on the listing pages too. Built on the user's
    own uploaded copies (his live files — the v17 fixed-color layer was
    never installed, so it is superseded by this theme-driven one). Each
    theme is mapped onto the listing pages' OWN CSS vars (--bg-primary,
    --accent, --accent-gradient, ...) under a namespaced [data-khtheme]
    attribute, so every component recolors and nothing clashes with the
    pages' [data-theme="light"]. New 🎨 palette button in the navbar opens
    a 2-column theme gallery (20 themes + "Site Default" = original look).
    All pages share the 'profile_theme' localStorage key: pick a theme on
    ANY page (including Profile) and it applies on every page. Early boot
    script in <head> applies the saved theme before first paint; profile
    got the same boot script to stop its theme flash. No rules change.

37. BADGES MEGA-UPGRADE (v20, profile + admin + watch): Achievement Badges
    section is now a showcase — medallion tiles for ALL achievements, earned
    ones glow with a shine sweep, locked ones are grayed with a 🔒, the goal
    text ("Watch 25 movies") and a live progress bar (e.g. 17/25). Header
    shows "X / 26 unlocked" + overall % bar. Achievements grew 18 -> 26:
    Immortal Viewer (200 watched), Stream God (500), Voice of the Community
    (50 comments), Town Crier (100), Legendary Critic (30 ratings), Grand
    Archivist (35 watchlist), Super Fan and Ultimate Fan combos. PLUS 10 new
    assignable badges (27 total) added to profile + admin Badge Management
    (+ BM_COLORS) + watch user cards: Diamond 💎, Dragon 🐉, Wizard 🧙,
    Night Owl 🦉, Marathoner 🏃, Horror Fan 👻, K-Drama Fan 💜, Khmer Pride
    🇰🇭, MVP 🏅, Artist 🎨. Profile pills got bigger, and the 10 built-ins
    that used to render gray (Bug Hunter..Gamer) finally have colors.
    No rules change. (Build note: profile.html has a doubled </head></head>
    quirk — v20 CSS was inserted before it; script guards make re-runs safe.)

38. PROFILE EXTRAS — ALL 4 PICKS (v21, profile.html only): (1) Level & XP —
    XP = watched×10 + comments×5 + ratings×3 + watchlist×2; 8 levels from
    🐣 Newbie to ⚡ Stream God (2500 XP) with medal, XP total and progress
    bar to the next level. (2) My Stats — watched/comments/ratings/
    watchlist/member-days cards, favorite genre (from the movies index)
    and a last-7-days activity bar chart. (3) My Watchlist — poster grid
    from watchlist/{uid} resolved through the movies index, tap to watch.
    (4) Custom Banner + Avatar Frames — Edit Profile gains a Banner URL
    field and a frame picker (None/Gold/Neon/Rainbow/Fire/Ice); saved to
    users/{uid} as bannerUrl + frame via the existing save (owner write,
    no rules change); custom banner dims the classic moon/trees art, the
    frame restyles the avatar glow ring. All rendering is one appended
    script (khRenderExtras / khApplyProfileStyle) hooked into
    loadUserData + updateProfileDisplay with one-line calls.

39. USER CARD BANNERS (v22, watch.html only): the comment user card now
    shows that person's custom banner as the card header background and
    their avatar frame as a glowing ring — read live from
    users/{uid}/bannerUrl + /frame (the ones they set on profile.html).
    No banner set = the classic purple gradient stays. Your OWN profile
    popup on watch.html shows your banner + frame too. Race-guarded so
    fast card-switching never shows the wrong person's banner.
    No rules change.

39b. HOTFIX (v23): v22's CSS block was inserted WITHOUT its <style> wrapper,
     so browsers printed the CSS as text at the top of watch.html. Wrapped
     it properly; the banner/frame JS was unaffected. (Lesson recorded:
     every injected CSS block must carry its own <style> tags — the splice
     helper does not add them.)

40. COMMENT THREADS + ADMIN-ONLY MODERATION (v24, watch.html + RULES):
    replies are now UNLIMITED — the comment tree renders recursively, every
    comment and reply has a Reply button (before: replies capped at 1
    level), indent caps visually at deep levels, and the 200-char caps on
    comment/reply inputs are gone. Delete is ADMIN-ONLY (owner or active
    admin): button renders only for admins, deleteComment() refuses
    everyone else, deleting removes the whole reply subtree, and
    firebase-rules.json now lets authors create/edit but NOT delete their
    own comments (admin delete unchanged) — RE-PUBLISH THE RULES or author
    deletes will fail with a permission error (by design). Admins also get
    a two-tap 🚫 Block button on each comment (uses the existing
    adminBanUser: bannedUsers + user flags + audit log).

41. MEGA UPDATE (v25, all pages): +8 THEMES (28 total) — Aurora 🌈,
    Bubblegum 🍬, Coffee House ☕, Lavender Haze 💜, Deep Sea 🐙, Cherry
    Cola 🍒, plus the first two LIGHT themes: Sky Cotton ☁️ and Vanilla
    Cream 🍦. watch.html JOINS the theme system (navbar 🎨 picker, accent
    remap + player glow) so themes now cover every page. +8 BADGES (35
    assignable): Phoenix, Comedian, Scholar, Detective, Chef, Traveler,
    Guardian, Champion — synced profile/admin/watch. +4 ACHIEVEMENTS (30
    total): Legendary Voice (150 comments), Grand Critic (50 ratings),
    Vault Keeper (50 watchlist), Hall of Famer (combo). REDESIGN polish:
    movie cards cascade in with a shine sweep on hover, themed navbar
    glow, profile sections animate in, level medal floats. Cleanup: the
    accumulated duplicate </head> runs in profile/watch were collapsed
    to one. No rules change.

42. MEGA UPDATE ROUND 2 (v26, all pages): +8 THEMES (36 total) — Retro
    VHS 📼, Matcha 🍵, Tuxedo 🤵, Berry Blast 🫐, Glacier 🧊, Peacock 🦚,
    Storm ⛈️, Pearl 🦪 (light). +8 BADGES (43 assignable): Ninja, Pirate,
    Astronaut, DJ, Streamer, Bookworm, Speedster, Healer — synced
    profile/admin/watch. +4 ACHIEVEMENTS (34 total): Immortal Viewer
    (1000 watched), Town Crier (250 comments), Master Critic (75
    ratings), Living Legend (combo). REDESIGN round 2: themed gradient
    scrollbars + selection colors, back-to-top button on listing pages,
    smoother card hover lift, profile XP bar animated shimmer, stat
    cards lift on hover, watchlist poster zoom, watch comments slide
    in. No rules change.

43. HOMEPAGE PICKS (v27, index.html): CINEMATIC HERO — the Featured
    spotlight is now a true slideshow: featured movies (Admin >
    Featured) crossfade inside the hero with a slow Ken Burns zoom,
    staggered title/meta/Watch-Now caption animation, progress dots,
    prev/next arrows, auto-advance 6.5s, pause on hover; no featured
    picks = original hero untouched. COMING SOON — new section under
    the hero listing titles with a future publishAt (Scheduled
    Publishing), soonest first (max 12), poster cards with premiere
    date badges and LIVE ticking countdowns; tapping early shows the
    premiere date, at zero the chip flips to "Out now!" and the card
    links to the watch page. Section hides itself when nothing is
    scheduled. No rules change.

44. CINEMATIC HERO PRO (v29, index.html): the hero slideshow restyled
    to the full-bleed reference look the owner sent — the backdrop now
    fills the ENTIRE hero section (94vh stage, marketing text column
    hidden while slides exist), each slide is a centered composition:
    letterspaced kicker (category • year • rating), GIANT uppercase
    title, 2-line description, outlined WATCH NOW button (fills white
    on hover), prev/next MOVIE TITLES in the bottom corners, dots
    bottom-center, cinematic vignette + gradient shade. Falls back to
    the classic hero when the catalog is empty.

45. CUSTOM HERO SLIDES (v33, admin + index): new Admin page "Hero
    Slides" — the owner adds his OWN slideshow images: image URL with
    live preview, big title, kicker line, description, optional movie
    link (dropdown), reorder ↑↓ and delete. Stored at
    settings/heroSlides (no rules change — settings is already
    public-read/admin-write). The homepage hero uses custom slides
    when the list is non-empty; Featured / most-viewed remain the
    automatic fallback when it's empty. Also fixed the v32 stage
    regression: aspect-ratio made the hero narrower than the screen —
    the stage is back to full width at height min(94vh, 56.25vw).

46. HERO SLIDES → SITE SETTINGS + EZ REDESIGN (v34, admin): the Hero
    Slides manager moved from its own sidebar page into Admin > Site
    Settings (top card) per the owner's request; the standalone page
    was removed (same settings/heroSlides data). New one-tap flow: a
    searchable poster grid of the whole catalog — tap a movie and the
    image, title, kicker (category • year • rating) and movie link
    all fill in automatically; then one tap on Add Slide. Pasting a
    custom image URL with live preview still works as before.

47. HERO CONTROL CENTER (v35, admin): the custom Hero Slides manager
    moved AGAIN — now onto the Featured Movies page (owner's call), so
    featured movies + custom images are managed in one place. The card
    sits under the featured grid: paste an image URL (live preview),
    title, kicker, description, optional movie link, Add Slide, plus
    the current-slides list with reorder/delete. Site Settings keeps a
    shortcut card that jumps to Featured. Same settings/heroSlides
    data; homepage behavior unchanged.

48. HERO SLIDES STUDIO (v36, admin Featured page): the Custom Hero
    Slides card rebuilt as a design studio — a LIVE stage preview that
    styles the slide exactly like the real homepage hero (shade,
    letterspaced kicker, giant uppercase title, description, outline
    WATCH NOW button) and updates as you type. Images can be added 4
    ways: paste a link, drag & drop a file onto the stage, Ctrl+V
    paste, or upload from device — device images are auto-cropped to
    exactly 1920×1080 JPEG in the browser, no hosting needed. Slide
    rows are drag-to-reorder (arrow buttons kept) with a LIVE badge
    when custom slides are active.

49. HERO SLIDES AUTO-FILL (v37, admin Featured page): the Title field
    is now a movie finder — type a name, poster suggestions drop down,
    tap one and EVERYTHING fills in automatically: image URL
    (backdrop), small text (category • year • rating), description,
    and the movie link, with the live stage preview updating. Picking
    a movie in the Link dropdown auto-fills the same way. All fields
    stay editable for fully custom slides.

50. DESCRIPTION FIX + FEATURED PAGE LAYOUT (v38, admin + index):
    auto-fill now reads the catalog's real synopsis field — movies
    store it as "desc" (the Add/Edit form's Description box), so
    Hero Slides auto-fill and the homepage hero's own slide
    descriptions (featured/most-viewed slides) actually show text.
    Layout: the Custom Hero Slides card now sits at the TOP of the
    Featured Movies page, with the featured poster grid underneath.

51. IMAGE PICKER GALLERY (v39, admin Featured page): under the Image
    URL field, a "Pick an image" gallery loads MANY choices for the
    selected movie — its own backdrop + poster first, then the full
    TMDB image library for that title (searched by name with the
    admin's existing TMDB key): up to 18 backdrops + 12 posters as
    tap-to-use tiles (selected tile gets a ring; backdrops insert at
    1920×1080). Auto-loads when a movie is auto-filled; "Find images"
    button reloads on demand. Kicker auto-fill now also uses the
    movie's genre when no single category is set.

52. FORM IMAGE GALLERY (v40, admin Content Manager Add/Edit form):
    a "Find Images" button beside Find Poster opens an Image Gallery
    with up to 18 backdrops + 18 posters from the TMDB image library
    for the exact title — tap a tile to use it. Auto-loads whenever
    Smart Import / title auto-fill picks a title. Poster tiles use
    the existing poster picker (with preview). NEW: backdrop tiles
    set a backdrop value the form never had before — it loads when
    editing and SAVES with the movie, so the wide image is finally
    pickable and editable per movie.

53. MULTI-PROVIDER AUTO-LINKS (v41, admin Add/Edit form): the video
    auto-fill no longer stamps the same EmbedMaster link into all 5
    servers. Each server now gets a DIFFERENT provider built from
    the TMDB/IMDb ID: S1 MAIN embedmaster.link/movie/{id},
    S2 BACKUP vidsrc.sh/embed/movie/{id}, S3 EXTRA
    vaplayer.ru/embed/movie/{id}, S4 EXTRA vidfast.vc/movie/{id}
    (TV uses /tv/ patterns). Server 5 stays untouched as the owner's
    own extra. Applies to Smart Import auto-fill and the manual
    "Fill all servers" button; hand-typed custom URLs are still
    never overwritten by auto-fill.

54. OLD-SCHOOL SECURITY MODEL RESTORED (v42, all 5 public pages):
    at the owner's request, the embedded Firebase config is GONE
    from index/movie/tvshows/watch/profile — no config and no apiKey
    anywhere in the page source. loadFirebaseConfig() once again
    fetches the config at runtime from the backend
    (GET /api/config/firebase; localhost -> localhost:5000/api,
    live -> the Render API), exactly like the original site.
    REQUIREMENT: the backend must be running and its FIREBASE_*
    env values must be the streamwave-kh ones, or pages cannot
    connect. The admin dashboard keeps its own built-in config,
    same as the original site.

55. BACK TO V41 PUBLIC PAGES (v43): at the owner's request, index /
    watch / tvshows / profile (and movie, same loader) are restored
    to the v41 state — built-in Firebase config, so EVERY function
    (hero slideshow, themes, badges, comments, stats…) works by
    simply opening the pages, no backend needed. The v42 server-
    config loader remains available in the v42 zip if the backend
    setup is completed later. Admin unchanged since v41.

56. V41 FUNCTIONS + OLD-SITE DISCRETION (v44, all 5 public pages):
    the Firebase config stays built in (every v41 function works
    standalone, no backend needed) but is now stored BASE64-ENCODED
    and decoded at runtime — page source no longer shows the apiKey,
    the config object, or any Firebase URL in plain text. Verified:
    zero key strings in the public pages, decode test passes, all
    five pages carry the identical streamwave-kh config. The real
    protection remains the published firebase-rules.json.

57. FOOTER SYNC + WELCOME POP-UPS DELETED (v45): tvshows.html's
    footer now uses the exact same layout rules as movie.html
    (desktop grid 2.5fr/1fr/1fr/1.2fr, 2 columns on tablet, 1 on
    phones, footer-bottom in a row) and the same footer logo
    markup — it was missing the responsive footer rules, which is
    why it stretched differently. The rotating "Welcome to
    KHMovieHub…" pop-up toast code (messages array +
    showRandomMessage + 1s timer) is removed from index, movie
    (×2 copies) and tvshows; watch/profile never had it.

58. MOBILE SMOOTH (v46, all public pages): scrolling on phones was
    janky because the pages run 12-25 backdrop-filter blurs, floating
    orbs/particles, glowing logos and a 7.5s Ken Burns hero zoom all
    at once. Now: every animation PAUSES while the user is scrolling
    (resumes 140ms after stopping); on screens <=820px the blur
    filters are off (navbar/bottom-nav get solid backgrounds
    instead), orbs are hidden, card shadows are lighter, and the
    DUPLICATE back-to-top button is fixed (the original #scrollTopBtn
    is hidden; the themed button remains, lifted above the bottom
    nav). Index hero on mobile: 74svh stage (stable svh units), no
    Ken Burns zoom, smaller title/kicker/description/button so the
    caption never collides with the navbar.

59. THEME PICKER MOVED INTO THE MOBILE MENU (v47): on screens
    <=820px the 🎨 theme button no longer sits in the navbar of
    index/movie/tvshows — the whole picker (button + theme grid)
    moves into the hamburger dropdown as a full-width "🎨 Change
    Theme" row, and the theme grid expands inline inside the menu.
    Rotate/resize to desktop and it returns to the navbar.
    watch.html has no dropdown menu, so its navbar theme button is
    hidden on mobile (themes are set from the other pages and apply
    site-wide via the shared setting).

60. SIGN-IN BUTTON + THEME MOVER FIXES (v48): the mobile menu's
    Sign In button never hid when logged in — the stylesheet rule
    ".mobile-menu .nav-cta { display: inline-block !important; }"
    defeated the JavaScript that hides it, so Sign In and the user
    row showed together. The !important is removed (the rule still
    wins over the plain link style by specificity; the JS show/hide
    now works). The v47 theme mover is also hardened: it re-checks
    placement on DOMContentLoaded, on load, and after 900ms, in
    addition to viewport changes.

61. SIGN-IN BUTTON — THE REAL FIX (v49): v48 removed one !important,
    but the base .nav-cta class itself carries "display: flex
    !important", which still defeated the JS hide on the mobile
    Sign In button (desktop was unaffected — it hides a wrapper).
    updateUIForUser now hides the mobile button with an inline
    !important (setProperty 'display:none' with priority), which
    beats every stylesheet rule, and restores it by removing the
    property on logout. Applied to index/movie/tvshows. Also:
    watch.html's "Toggle Theme" moon button is hidden on mobile
    (<=820px), like the palette button — no theme buttons remain
    in watch's mobile navbar.

62. TABLET UI (v50): tablets in landscape (821-1240px) fell into
    the gap between the mobile and desktop layouts. Navbar diet for
    that range on index/movie/tvshows: tighter link gaps/type,
    search capped at 200px (was flexing to 400), username
    ellipsized, mini badge icons hidden, smaller theme button — no
    more crammed/overlapping bar. Hero captions: the v46
    scroll-pause was also freezing slideshow caption entrances
    mid-animation (titles vanishing, ghost captions while
    scrolling) — captions are now exempt, outgoing captions fade
    with their slide, and at <=1240px crossfades shorten to .65s,
    caption entrances speed up with compressed staggers, and the
    hero title is capped at 4.4rem/6.4vw.

63. TABLET NAVBAR ROUND 2 (v51): on the owner's tablet the v50
    range (to 1240px) still left the bar over-full — "TV Shows"
    wrapped onto two lines, the badge crowns still showed, and the
    search pill was clipped at the right edge. The tablet rules now
    span 821-1440px (covers every iPad incl. 12.9" landscape):
    links can never wrap (nowrap), navbar gets 14px side padding
    and overflow clipped, search is capped at a flexible 180px,
    the user chip is tightened with an ellipsized name, and the
    mini badge icons stay hidden in this range.

64. SEARCH DROPDOWN ON TABLET (v52): the v50/v51 navbar diet
    shrank the search box to ~180px — and since the results
    dropdown is exactly as wide as the box, search results got
    squeezed into a skinny column with colliding text and the ⌘K
    pill overlapping the input. The dropdown is now decoupled from
    the box at <=1440px: a proper min(440px, 92vw) panel anchored
    to the right edge of the search box, capped at 72vh tall, the
    ⌘K shortcut pill hidden in this range, and result titles
    ellipsize instead of wrapping over the meta row.

65. SEARCH REBUILT (v53): the search dropdown was rebuilt as a
    modern panel instead of patching widths again. Solid dark
    panel (no washed-out blur), 16px radius, deep shadow; on
    <=1440px it pins as a fixed card under the navbar
    (min(460px, 94vw), right:14px) so it can never clip or squeeze;
    on desktop it right-anchors at 440px. Result rows are clean
    cards (46×66 posters, no more text jumping sideways on hover —
    the old hover shoved text 20px right), titles/meta ellipsize
    on one line, and the "No results" state got a proper icon
    circle and tappable suggestion chips.

66. TABLET SEARCH — THE REAL ROOT CAUSE (v54): the owner's tablet
    portrait viewport is ~769-820px wide, exactly on the ORIGINAL
    design's seam: at >=769px the site shows the desktop navbar
    (inline search box, badges, no wrap protection) in phone-like
    space — hence the wrapped "TV Shows", crowns and the clipped
    search pill, and why the 821px+ rules in v50-v53 never matched
    his screen. Now, from 769px to 1440px: the inline search box
    is GONE, replaced by the clean search icon button that opens
    the full-screen search (big input + card results, same as
    phones) — plus nowrap links, hidden mini-badges and an
    ellipsized username across the whole range.

67. ALL CODE COMMENTS REMOVED (v55): every explanatory comment
    text — the "// FIXED (all pages)..." config note and all
    others like it — stripped from all 6 HTML files (JS // and
    /* */ comments, CSS /* */ comments, and HTML <!-- -->
    comments). Done with a string/regex-aware stripper so no
    code was touched: verified — every inline script still
    passes syntax check, function/URL/config counts unchanged
    (the only 'function' count differences were the word inside
    the removed comments themselves), and the encoded Firebase
    config still decodes to streamwave-kh. Files are ~4-5%
    smaller. firebase-rules.json had no comments; unchanged.

68. TABLET GLITCH FIXES (v56), from the owner's screen recording
    of the live site: (1) a dark maroon block covered half the
    hero for seconds and slides changed in slow steps — the
    tablet GPU was choking on the site's many backdrop-blur
    layers (only phones were exempted before). At <=1440px the
    blur is now off on the navbar, cards, panels and modals, the
    navbar uses a solid theme background, and the floating orbs
    are hidden — same rule that made phones smooth in v46.
    (2) The hero stage and slides now sit on a neutral near-black
    background, so a still-loading slide reads as clean black
    instead of a theme-colored rectangle, and slide images fade
    in only when their slide is active. (3) The navbar is exempt
    from the scroll animation-pause, so its contents can never
    be caught frozen invisible mid-animation.

69. INDEX GLITCH KILL (v57): the homepage hero's effect stack
    itself was the glitch source, so the heavy layers were
    removed rather than tuned: the full-screen blend-mode grade
    overlay (forces the GPU to re-blend the whole hero every
    frame) is now a plain faint tint; the Ken Burns zoom on
    slide images is off (static images, only a simple opacity
    crossfade remains); inactive slides are fully removed from
    painting via visibility toggling; the hero visual no longer
    waits for the fade-up entrance system; and a 1.4s safety
    timer force-reveals any fade-up element the scroll observer
    missed, so content can never sit invisible. Navbar animation
    disabled outright on index.

70. SMOOTH EVERYWHERE (v58): the tablet smoothness treatment
    now covers the pages it missed. watch.html (19 blur layers)
    and profile.html (31 blur layers — the worst page on the
    site) lose all backdrop-blur at <=1440px and hide their
    floating orbs; watch's navbar goes solid. On the listing
    pages, movie-card entrance animations are disabled at
    <=1440px (cards just appear — no pop-in, no frozen-invisible
    cards mid-scroll), sticky hover lift is disabled on touch
    devices (hover:none), and movie/tvshows got the same fade-up
    safety reveal timer as index.

71. ONE BACK-TO-TOP BUTTON (v59): the original #scrollTopBtn
    and the v26-added #khTopBtn were both visible on desktop
    (v46 only separated them on phones). #khTopBtn is now hidden
    at every width on index/movie/tvshows; the original button
    is the only one — it already lifts itself above the mobile
    bottom nav by design, and on phones it is un-hidden again
    (its visibility is still gated by the .show scroll class).

72. COMING SOON REDESIGN + GENRE AUTO-FILL FIX (v60): (1) The
    Coming Soon row was a horizontal scroll strip of tiny
    fixed 148px cards — with only 2 scheduled movies the
    section was mostly empty dark space. It is now a full-width
    grid (minmax(230px, 1fr)): 2 movies stretch to half the
    page each, big posters, bigger titles and countdown pills,
    no empty void. (2) Admin Content Manager Genre: the label
    carried a duplicate "auto-fill" span that went stale
    (showed a previous import's genres while the field showed
    the current one — e.g. label "Animation, Action, Adventure"
    vs field "Action"). The span is removed; the Genre field
    itself is the single source of truth and the Smart Import /
    title auto-fill still writes all 3 TMDB genres into it.
    Also tightened autoAddKhmerDub's keyword list ('kh' as a
    substring could false-fire on any word containing "kh").

73. COMING SOON = RECENT MOVIES CARDS (v61): the Coming Soon
    cards were rebuilt to use the exact same movie-card
    template as Recent Movies: poster with genre chip (top
    left), 4K badge (top right), Movie/TV Show pill, title +
    gold rating pill, year + genre chip, 5 stars (display
    only — unreleased titles can't be rated), description
    snippet, premiere date line, and the live countdown as a
    full-width gradient pill where the Watch button sits
    (it flips to green "Out now!" at zero, and tapping the
    card then opens the watch page). The grid now matches the
    movies grid exactly — 2 columns on phones, 3 on small
    tablets, 4 on desktop, 5 on wide screens — so Coming Soon
    and Recent Movies look like one family.

74. TRAILER PLAY BUTTON REMOVED + GENRE = ONE WORD (v62): (1)
    The big purple play button circle on the Movie Trailers
    thumbnail is gone — the thumbnail itself is still the
    button (the whole facade keeps its tap-to-play handler),
    so trailers still play on tap, just with a clean poster.
    (2) Admin Genre auto-fill now puts exactly ONE genre word
    (the first TMDB genre, e.g. "Action") instead of three —
    the earlier v60 note was wrong about what he wanted; the
    user clarified "auto put one words in here". Covers both
    Smart Import and title-typing auto-fill (both use
    fillDetailsFromTMDB). Categories chips still map all
    genres as before.
