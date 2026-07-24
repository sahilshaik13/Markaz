# 04b — Route handbook (handlers only)

Excerpts of FastAPI handlers under `backend/app` (decorator + signature + short body).
Full modules live in the repo — this volume does not re-embed entire files.

## `backend/app/routes/auth.py`

### `demo_login`

```python
@router.post("/auth/demo-login")
def demo_login(body: DemoLoginBody):

    email = body.email.strip().lower()
    password = body.password
    if not email or not password:
        raise HTTPException(400, "Email and password required")

    role = (body.role or "student").strip().lower()
    if role not in ("student", "admin"):
        role = "student"

    sb = get_sb()
    found = sb.table("demo_accounts").select("*").eq("email", email).limit(1).execute()
    rows = found.data or []

    if rows:
        account = rows[0]
        if not verify_password(password, account["password_hash"]):
            raise HTTPException(
                401,
                "Wrong password for this demo account. Use the same password you chose last time.",
            )
        profile_id = account["profile_id"]
        profile = sb.table("profiles").select("*").eq("id", profile_id).single().execute().data
        token = make_token(profile_id=profile_id, role=account["role"], email=email)
        memberships = (
            sb.table("community_memberships")
            .select("community_id,status")
            .eq("profile_id", profile_id)
            .execute()
            .data
            or []
        )
        return {
            "token": token,
            "profile": profile,
```

## `backend/app/routes/bunny.py`

### `get_config`

```python
@router.get("/config")
def get_config():

    return bunny.public_config()


```

### `list_videos`

```python
@router.get("/videos")
async def list_videos(
    page: int = Query(1, ge=1),
    itemsPerPage: int = Query(24, ge=1, le=100),
    search: str = Query(""),
    orderBy: str = Query("date"),
    _admin: dict = Depends(require_admin),
):

    lid = bunny.library_id()
    data = await bunny.stream_request(
        "GET",
        f"/library/{lid}/videos",
        params={
            "page": page,
            "itemsPerPage": itemsPerPage,
            "search": search or "",
            "orderBy": orderBy,
        },
        readonly=True,
    )
    items = [bunny.enrich_video(v) for v in (data.get("items") or [])]
    return {
        "totalItems": data.get("totalItems") or 0,
        "currentPage": data.get("currentPage") or page,
        "itemsPerPage": data.get("itemsPerPage") or itemsPerPage,
        "items": items,
    }


```

### `get_video`

```python
@router.get("/videos/{video_id}")
async def get_video(video_id: str, _admin: dict = Depends(require_admin)):

    lid = bunny.library_id()
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


```

### `create_video`

```python
@router.post("/videos")
async def create_video(body: CreateVideoBody, _admin: dict = Depends(require_admin)):

    lid = bunny.library_id()
    payload: dict = {"title": body.title.strip()}
    if body.collectionId:
        payload["collectionId"] = body.collectionId
    data = await bunny.stream_request("POST", f"/library/{lid}/videos", json_body=payload)
    return bunny.enrich_video(data)


```

### `upload_video`

```python
@router.post("/videos/{video_id}/upload")
async def upload_video(
    video_id: str,
    file: UploadFile = File(...),
    _admin: dict = Depends(require_admin),
):

    lid = bunny.library_id()
    content = await file.read()
    await bunny.stream_request(
        "PUT",
        f"/library/{lid}/videos/{video_id}",
        content=content,
        content_type=file.content_type or "application/octet-stream",
        timeout=300.0,
    )
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


```

### `create_and_upload`

```python
@router.post("/upload")
async def create_and_upload(
    title: str = Form(...),
    file: UploadFile = File(...),
    _admin: dict = Depends(require_admin),
):

    """Create a video object then upload the binary in one step."""
    lid = bunny.library_id()
    created = await bunny.stream_request(
        "POST",
        f"/library/{lid}/videos",
        json_body={"title": title.strip() or (file.filename or "Untitled")},
    )
    video_id = created.get("guid")
    if not video_id:
        return {"ok": False, "detail": "Create succeeded but no guid returned", "created": created}
    content = await file.read()
    await bunny.stream_request(
        "PUT",
        f"/library/{lid}/videos/{video_id}",
        content=content,
        content_type=file.content_type or "application/octet-stream",
        timeout=300.0,
    )
    data = await bunny.stream_request("GET", f"/library/{lid}/videos/{video_id}", readonly=True)
    return bunny.enrich_video(data)


```

### `delete_video`

```python
@router.delete("/videos/{video_id}")
async def delete_video(video_id: str, _admin: dict = Depends(require_admin)):

    lid = bunny.library_id()
    await bunny.stream_request("DELETE", f"/library/{lid}/videos/{video_id}")
    return {"ok": True, "id": video_id}


```

### `library_statistics`

```python
@router.get("/statistics")
async def library_statistics(
    dateFrom: Optional[str] = None,
    dateTo: Optional[str] = None,
    hourly: bool = False,
    videoGuid: Optional[str] = None,
    _admin: dict = Depends(require_admin),
):

    """Bunny Stream analytics — views, watch time, countries, engagement."""
    lid = bunny.library_id()
    params: dict = {"hourly": str(hourly).lower()}
    if dateFrom:
        params["dateFrom"] = dateFrom
    if dateTo:
        params["dateTo"] = dateTo
    if videoGuid:
        params["videoGuid"] = videoGuid
    data = await bunny.stream_request(
        "GET",
        f"/library/{lid}/statistics",
        params=params,
        readonly=True,
    )
    return {
        "libraryId": lid,
        "videoGuid": videoGuid,
        "hourly": hourly,
        "viewsChart": data.get("viewsChart") or {},
        "watchTimeChart": data.get("watchTimeChart") or {},
        "countryViewCounts": data.get("countryViewCounts") or {},
        "countryWatchTime": data.get("countryWatchTime") or {},
        "engagementScore": data.get("engagementScore"),
    }


```

### `play_info`

```python
@router.get("/videos/{video_id}/play")
async def play_info(video_id: str):

    """Public play URLs for embed (no secret keys)."""
    return {
        "videoId": video_id,
        "libraryId": bunny.library_id(),
        "embedUrl": bunny.embed_url(video_id),
        "embedUrlHeatmap": bunny.embed_url(video_id, heatmap=True),
        "thumbnailUrl": bunny.thumbnail_url(video_id),
        "hlsUrl": f"https://{bunny.cdn_hostname()}/{video_id}/playlist.m3u8"
        if bunny.cdn_hostname()
        else None,
    }
```

## `backend/app/routes/chapters.py`

### `list_chapters`

```python
@router.get("/chapters")
def list_chapters(course_id: Optional[str] = Query(None)):

    sb = get_sb()
    q = sb.table("chapters").select("*").order("order")
    if course_id:
        q = q.eq("course_id", course_id)
    return q.execute().data or []


```

### `get_chapter`

```python
@router.get("/chapters/{chapter_id}")
def get_chapter(chapter_id: str):

    sb = get_sb()
    doc = sb_one(sb.table("chapters").select("*").eq("id", chapter_id))
    if not doc:
        raise HTTPException(404, "Chapter not found")
    lessons = (
        sb.table("lessons").select("*").eq("chapter_id", chapter_id).order("order").execute().data or []
    )
    test = None
    if doc.get("test_id"):
        test = sb_one(sb.table("tests").select("*").eq("id", doc["test_id"]))
    return {**doc, "lessons": lessons, "test": test}


```

### `chapter_context`

```python
@router.get("/chapters/{chapter_id}/context")
def chapter_context(chapter_id: str, course_id: Optional[str] = Query(None)):

    sb = get_sb()
    if chapter_id in ("new", "create"):
        if not course_id:
            raise HTTPException(400, "course_id is required for a new chapter")
        course = sb_one(sb.table("courses").select("*").eq("id", course_id))
        if not course:
            raise HTTPException(404, "Course not found")
        chapter = {
            "id": "new",
            "course_id": course_id,
            "name": "",
            "description": "",
            "status": "Draft",
            "color": "green",
            "order": 1,
            "lessons": [],
            "test": None,
        }
        return {"chapter": chapter, "lessons": [], "course": course, "test": None}
    doc = get_chapter(chapter_id)
    course = None
    if doc.get("course_id"):
        course = sb_one(sb.table("courses").select("*").eq("id", doc["course_id"]))
    elif course_id:
        course = sb_one(sb.table("courses").select("*").eq("id", course_id))
    return {
        "chapter": doc,
        "lessons": doc.get("lessons") or [],
        "course": course,
        "test": doc.get("test"),
        "community": None,
        "availableTests": [],
    }

```

### `save_chapter`

```python
@router.post("/chapters/{chapter_id}/save")
def save_chapter(chapter_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    course_id = body.course_id or payload.get("course_id")
    if not course_id:
        raise HTTPException(400, "course_id required")
    rid = chapter_id if chapter_id not in ("new", "create") else f"ch-{uuid.uuid4().hex[:10]}"
    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"
    row = {
        "id": rid,
        "course_id": course_id,
        "name": payload.get("name") or "Untitled chapter",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "description": payload.get("description") or "",
        "description_ar": payload.get("description_ar"),
        "color": payload.get("color") or "green",
        "order": int(payload.get("order") or 1),
        "status": status,
        "test_attached": bool(payload.get("test_attached") or payload.get("testAttached")),
        "test_id": payload.get("test_id") or payload.get("testId"),
    }
    existing = sb_one(sb.table("chapters").select("id").eq("id", rid))
    if existing:
        saved = sb.table("chapters").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("chapters").insert(row).execute().data[0]
    return saved


```

### `delete_chapter`

```python
@router.delete("/chapters/{chapter_id}")
def delete_chapter(chapter_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("chapters").select("id").eq("id", chapter_id))
    if not existing:
        raise HTTPException(404, "Chapter not found")
    sb.table("chapters").delete().eq("id", chapter_id).execute()
    return {"ok": True, "id": chapter_id}
```

## `backend/app/routes/communities.py`

### `list_communities`

```python
@router.get("/communities")
def list_communities(user: Optional[dict] = Depends(optional_user)):

    sb = get_sb()
    rows = sb.table("communities").select("*").order("name").execute().data or []
    suggested = []
    memberships = set()
    if user:
        profile = sb.table("profiles").select("*").eq("id", user["profile_id"]).single().execute().data
        ms = (
            sb.table("community_memberships")
            .select("community_id,status")
            .eq("profile_id", user["profile_id"])
            .execute()
            .data
            or []
        )
        memberships = {m["community_id"]: m["status"] for m in ms}
        ranked = sorted(rows, key=lambda c: _suggest_score(profile, c), reverse=True)
        suggested = [c["id"] for c in ranked if _suggest_score(profile, c) >= 3][:6]
        for c in rows:
            ok, reason = _can_join(profile, c)
            c["can_join"] = ok
            c["join_blocked_reason"] = None if ok else reason
            c["membership_status"] = memberships.get(c["id"])
            c["suggested"] = c["id"] in suggested
    return {"communities": rows, "suggested_ids": suggested}


```

### `get_community`

```python
@router.get("/communities/{community_id}")
def get_community(community_id: str):

    doc = sb_one(
        build=lambda: get_sb().table("communities").select("*").eq("id", community_id)
    )
    if not doc:
        raise HTTPException(404, "Community not found")
    courses = (
        sb_execute(
            lambda: get_sb()
            .table("courses")
            .select("*")
            .eq("community_id", community_id)
            .order("order")
        ).data
        or []
    )
    course_ids = [c["id"] for c in courses]
    chapters_by_course: dict[str, list] = {cid: [] for cid in course_ids}
    if course_ids:
        all_chapters = (
            sb_execute(
                lambda: get_sb()
                .table("chapters")
                .select("id,course_id")
                .in_("course_id", course_ids)
            ).data
            or []
        )
        for ch in all_chapters:
            chapters_by_course.setdefault(ch["course_id"], []).append(ch)

    chapter_ids = [ch["id"] for chs in chapters_by_course.values() for ch in chs]
    lessons_by_chapter: dict[str, list] = {cid: [] for cid in chapter_ids}
    if chapter_ids:
        all_lessons = (
```

### `community_context`

```python
@router.get("/communities/{community_id}/context")
def community_context(community_id: str):

    return get_community(community_id)


```

### `save_community`

```python
@router.post("/communities/{community_id}/save")
def save_community(community_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    cid = community_id if community_id not in ("new", "create") else _slug(payload.get("name") or "community")
    row = {
        "id": cid,
        "name": payload.get("name") or "Untitled",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "language": payload.get("language") or "English",
        "gender": payload.get("gender") or "Mixed",
        "icon": payload.get("icon") or "mosque",
        "color": payload.get("color") or "green",
        "description": payload.get("description") or "",
        "description_ar": payload.get("description_ar") or payload.get("descriptionAr"),
        "for_converts": bool(payload.get("for_converts") or payload.get("forConverts")),
        # Join is automatic for eligible students — approval queue removed.
        "approval_required": False,
        "invite_link": payload.get("invite_link")
        or f"https://markazalsalam.academy/join/{cid}",
        "status": payload.get("status") or "Published",
    }
    existing = sb_one(sb.table("communities").select("id").eq("id", cid))
    if existing:
        saved = sb.table("communities").update(row).eq("id", cid).execute().data[0]
    else:
        saved = sb.table("communities").insert(row).execute().data[0]
    return saved


```

### `delete_community`

```python
@router.delete("/communities/{community_id}")
def delete_community(community_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("communities").select("id").eq("id", community_id))
    if not existing:
        raise HTTPException(404, "Community not found")
    sb.table("communities").delete().eq("id", community_id).execute()
    return {"ok": True, "id": community_id}


```

### `join_community`

```python
@router.post("/communities/{community_id}/join")
def join_community(community_id: str, user: dict = Depends(current_user)):

    sb = get_sb()
    community = sb_one(sb.table("communities").select("*").eq("id", community_id))
    if not community:
        raise HTTPException(404, "Community not found")
    profile = sb.table("profiles").select("*").eq("id", user["profile_id"]).single().execute().data
    ok, reason = _can_join(profile, community)
    if not ok:
        raise HTTPException(403, reason)

    # Automatic join for eligible students (gender / audience rules only).
    status = "joined"
    existing = sb_one(
        sb.table("community_memberships")
        .select("*")
        .eq("profile_id", user["profile_id"])
        .eq("community_id", community_id)
    )
    if existing:
        # Promote any legacy pending/rejected rows to joined.
        if existing.get("status") != "joined":
            updated = (
                sb.table("community_memberships")
                .update({"status": status})
                .eq("id", existing["id"])
                .execute()
            )
            data = sb_data(updated) or []
            return data[0] if data else {**existing, "status": status}
        return existing

    inserted = (
        sb.table("community_memberships")
        .insert(
            {
```

## `backend/app/routes/courses.py`

### `list_courses`

```python
@router.get("/courses")
def list_courses(community_id: Optional[str] = Query(None)):

    def build():
        q = get_sb().table("courses").select("*").order("order")
        if community_id:
            q = q.eq("community_id", community_id)
        return q

    return sb_execute(build).data or []


```

### `get_course`

```python
@router.get("/courses/{course_id}")
def get_course(course_id: str):

    doc = sb_one(build=lambda: get_sb().table("courses").select("*").eq("id", course_id))
    if not doc:
        raise HTTPException(404, "Course not found")
    chapters = (
        sb_execute(
            lambda: get_sb()
            .table("chapters")
            .select("*")
            .eq("course_id", course_id)
            .order("order")
        ).data
        or []
    )
    chapter_ids = [ch["id"] for ch in chapters]
    tests_by_chapter: dict[str, dict] = {}
    if chapter_ids:
        linked = (
            sb_execute(
                lambda: get_sb()
                .table("tests")
                .select("id,chapter_id,name,name_ar,status")
                .in_("chapter_id", chapter_ids)
            ).data
            or []
        )
        for t in linked:
            cid = t.get("chapter_id")
            if not cid:
                continue
            prev = tests_by_chapter.get(cid)
            if not prev or str(t.get("status") or "").lower() == "published":
                tests_by_chapter[cid] = t
        by_course = (
            sb_execute(
```

### `course_context`

```python
@router.get("/courses/{course_id}/context")
def course_context(course_id: str, community_id: Optional[str] = Query(None)):

    sb = get_sb()
    if course_id in ("new", "create"):
        if not community_id:
            raise HTTPException(400, "community_id is required for a new course")
        community = sb_one(sb.table("communities").select("*").eq("id", community_id))
        if not community:
            raise HTTPException(404, "Community not found")
        course = {
            "id": "new",
            "community_id": community_id,
            "name": "",
            "description": "",
            "status": "Draft",
            "teacher_id": None,
            "pass_mark": 70,
            "color": "green",
            "icon": "book-open",
            "chapters": [],
        }
        return {
            "course": course,
            "chapters": [],
            "community": community,
            "teachers": [],
        }

    doc = get_course(course_id)
    community = None
    cid = community_id or doc.get("community_id")
    if cid:
        community = sb_one(sb.table("communities").select("*").eq("id", cid))
    chapters = doc.get("chapters") or []
    return {
        "course": doc,
```

### `save_course`

```python
@router.post("/courses/{course_id}/save")
def save_course(course_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    cid = body.community_id or payload.get("community_id")
    if not cid:
        raise HTTPException(400, "community_id required")
    rid = course_id if course_id not in ("new", "create") else f"co-{uuid.uuid4().hex[:10]}"
    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"
    row = {
        "id": rid,
        "community_id": cid,
        "name": payload.get("name") or "Untitled course",
        "name_ar": payload.get("name_ar") or payload.get("nameAr"),
        "description": payload.get("description") or "",
        "color": payload.get("color") or "green",
        "status": status,
        "icon": payload.get("icon") or "book-open",
        "pass_mark": int(payload.get("pass_mark") or payload.get("passMark") or 70),
        "order": int(payload.get("order") or 1),
    }
    existing = sb_one(sb.table("courses").select("id").eq("id", rid))
    if existing:
        saved = sb.table("courses").update(row).eq("id", rid).execute().data[0]
    else:
        saved = sb.table("courses").insert(row).execute().data[0]
    return saved


```

### `delete_course`

```python
@router.delete("/courses/{course_id}")
def delete_course(course_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("courses").select("id").eq("id", course_id))
    if not existing:
        raise HTTPException(404, "Course not found")
    sb.table("courses").delete().eq("id", course_id).execute()
    return {"ok": True, "id": course_id}
```

## `backend/app/routes/events.py`

### `track_click`

```python
@router.post("/events/click")
def track_click(body: ClickBody, user: dict = Depends(current_user)):

    sb = get_sb()
    row = {
        "profile_id": user["profile_id"],
        "event": body.event.strip()[:80],
        "target_type": (body.target_type or None),
        "target_id": (body.target_id or None),
        "path": (body.path or None),
        "meta": body.meta or {},
    }
    inserted = sb.table("click_events").insert(row).execute()
    data = sb_data(inserted) or []
    return data[0] if data else row
```

## `backend/app/routes/lessons.py`

### `list_lessons`

```python
@router.get("/lessons")
def list_lessons(chapter_id: Optional[str] = Query(None)):

    sb = get_sb()
    q = sb.table("lessons").select("*").order("order")
    if chapter_id:
        q = q.eq("chapter_id", chapter_id)
    return q.execute().data or []


```

### `get_lesson`

```python
@router.get("/lessons/{lesson_id}")
def get_lesson(lesson_id: str):

    doc = sb_one(build=lambda: get_sb().table("lessons").select("*").eq("id", lesson_id))
    if not doc:
        raise HTTPException(404, "Lesson not found")
    return _public_lesson(doc)


```

### `lesson_context`

```python
@router.get("/lessons/{lesson_id}/context")
def lesson_context(lesson_id: str, chapter_id: Optional[str] = Query(None)):

    if lesson_id in ("new", "create"):
        if not chapter_id:
            raise HTTPException(400, "chapter_id is required for a new lesson")
        chapter = sb_one(
            build=lambda: get_sb().table("chapters").select("*").eq("id", chapter_id)
        )
        if not chapter:
            raise HTTPException(404, "Chapter not found")
        course_id = chapter["course_id"]
        course = sb_one(
            build=lambda: get_sb().table("courses").select("*").eq("id", course_id)
        )
        lesson = {
            "id": "new",
            "chapter_id": chapter_id,
            "name": "",
            "type": "Video",
            "status": "Draft",
            "bunny_video_id": "",
            "materials": [],
            "description": "",
            "content": "",
            "test_id": chapter.get("test_id"),
        }
        test = None
        tid = chapter.get("test_id")
        if tid:
            test = sb_one(build=lambda tid=tid: get_sb().table("tests").select("*").eq("id", tid))
        return {"lesson": lesson, "chapter": chapter, "course": course, "test": test}

    lesson = sb_one(build=lambda: get_sb().table("lessons").select("*").eq("id", lesson_id))
    if not lesson:
        raise HTTPException(404, "Lesson not found")
    lesson = _public_lesson(lesson)
```

### `save_lesson`

```python
@router.post("/lessons/{lesson_id}/save")
def save_lesson(lesson_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    payload = dict(body.payload or {})
    rid = lesson_id if lesson_id not in ("new", "create") else f"l-{uuid.uuid4().hex[:10]}"
    existing = sb_one(
        build=lambda: get_sb().table("lessons").select("id,chapter_id").eq("id", rid)
    )

    chapter_id = (
        body.chapter_id
        or payload.get("chapter_id")
        or (existing or {}).get("chapter_id")
    )
    if not chapter_id:
        raise HTTPException(400, "chapter_id required")
    if not sb_one(
        build=lambda: get_sb().table("chapters").select("id").eq("id", chapter_id)
    ):
        raise HTTPException(404, "Chapter not found")

    status = "Published" if body.action == "publish" else (payload.get("status") or "Draft")
    row = _lesson_row(payload, chapter_id=chapter_id, rid=rid, status=status)

    if existing:
        result = sb_execute(lambda: get_sb().table("lessons").update(row).eq("id", rid))
    else:
        result = sb_execute(lambda: get_sb().table("lessons").insert(row))
    data = sb_data(result) or []
    if not data:
        raise HTTPException(500, "Could not save lesson")
    return _public_lesson(data[0])


```

### `delete_lesson`

```python
@router.delete("/lessons/{lesson_id}")
def delete_lesson(lesson_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    existing = sb_one(sb.table("lessons").select("id").eq("id", lesson_id))
    if not existing:
        raise HTTPException(404, "Lesson not found")
    sb.table("lessons").delete().eq("id", lesson_id).execute()
    return {"ok": True, "id": lesson_id}
```

## `backend/app/routes/live.py`

### `list_live_classes`

```python
@router.get("/live-classes")
def list_live_classes(user: Optional[dict] = Depends(optional_user)):

    sb = get_sb()
    rows = sb.table("live_classes").select("*").order("starts_at").execute().data or []
    if user:
        profile = (
            sb.table("profiles").select("gender").eq("id", user["profile_id"]).single().execute().data
        )
        pg = (profile.get("gender") or "male").lower()
        filtered = []
        for r in rows:
            aud = r.get("audience") or "Mixed"
            if aud == "Women Only" and pg != "female":
                continue
            if aud == "Men Only" and pg != "male":
                continue
            filtered.append(_public_live_row(r))
        return filtered
    return [_public_live_row(r) for r in rows]


```

### `get_live_class`

```python
@router.get("/live-classes/{class_id}")
def get_live_class(class_id: str):

    sb = get_sb()
    doc = sb.table("live_classes").select("*").eq("id", class_id).maybe_single().execute().data
    if not doc:
        raise HTTPException(404, "Class not found")
    return _public_live_row(doc)


```

### `save_live_class`

```python
@router.put("/live-classes/{class_id}")
def save_live_class(class_id: str, payload: dict[str, Any], _admin: dict = Depends(require_admin)):

    sb = get_sb()
    rid = class_id if class_id not in ("new", "create") else f"live-{uuid.uuid4().hex[:10]}"

    community_id = payload.get("community_id") or payload.get("communityId")
    audience = payload.get("audience") or payload.get("gender")
    if not audience and community_id:
        community = (
            sb.table("communities").select("gender").eq("id", community_id).maybe_single().execute().data
        )
        audience = (community or {}).get("gender") or "Mixed"

    teacher_id = payload.get("teacher_id")
    teacher_name = payload.get("teacher_name") or payload.get("teacherName")
    if teacher_id and not teacher_name:
        teacher = sb.table("teachers").select("name").eq("id", teacher_id).maybe_single().execute().data
        if not teacher:
            teacher = (
                sb.table("profiles")
                .select("display_name")
                .eq("id", teacher_id)
                .maybe_single()
                .execute()
                .data
            )
        teacher_name = (teacher or {}).get("name") or (teacher or {}).get("display_name")

    starts_at = _derive_starts_at(payload)
    ends_at = _derive_ends_at(payload, starts_at)
    meeting_url = (
        payload.get("meeting_url")
        or payload.get("meetingUrl")
        or payload.get("meeting_link")
        or payload.get("meetingLink")
        or ""
```

### `delete_live_class`

```python
@router.delete("/live-classes/{class_id}")
def delete_live_class(class_id: str, _admin: dict = Depends(require_admin)):

    get_sb().table("live_classes").delete().eq("id", class_id).execute()
    return {"ok": True}


class StatusBody(BaseModel):
    status: str


```

### `update_status`

```python
@router.post("/live-classes/{class_id}/status")
def update_status(class_id: str, body: StatusBody, _admin: dict = Depends(require_admin)):

    saved = (
        get_sb()
        .table("live_classes")
        .update({"status": _title_status(body.status).lower()})
        .eq("id", class_id)
        .execute()
        .data[0]
    )
    return _public_live_row(saved)
```

## `backend/app/routes/me.py`

### `get_me`

```python
@router.get("/me")
def get_me(user: dict = Depends(current_user)):

    sb = get_sb()
    profile = sb.table("profiles").select("*").eq("id", user["profile_id"]).single().execute().data
    memberships = (
        sb.table("community_memberships")
        .select("*, communities(*)")
        .eq("profile_id", user["profile_id"])
        .execute()
        .data
        or []
    )
    locked = bool(profile.get("onboarding_complete"))
    return {
        "profile": profile,
        "role": user["role"],
        "memberships": memberships,
        "segregation_locked": locked,
    }


```

### `patch_me`

```python
@router.patch("/me")
def patch_me(body: MePatch, user: dict = Depends(current_user)):

    payload = {k: v for k, v in body.model_dump().items() if v is not None}
    if "gender" in payload and payload["gender"] not in ("male", "female"):
        payload["gender"] = "male"

    sb = get_sb()
    current = sb_one(sb.table("profiles").select("*").eq("id", user["profile_id"]))
    if not current:
        raise HTTPException(404, "Profile not found")

    # Gender / convert status drive community eligibility — lock after onboarding.
    if current.get("onboarding_complete"):
        for field in SEGREGATION_FIELDS:
            if field not in payload:
                continue
            if payload[field] != current.get(field):
                raise HTTPException(
                    403,
                    "Gender and convert status cannot be changed after profile setup.",
                )
            payload.pop(field, None)

    if not payload:
        return {"profile": current, "segregation_locked": True}

    updated = sb.table("profiles").update(payload).eq("id", user["profile_id"]).execute().data[0]
    return {
        "profile": updated,
        "segregation_locked": bool(updated.get("onboarding_complete")),
    }
```

## `backend/app/routes/progress.py`

### `get_progress`

```python
@router.get("/progress")
def get_progress(user: dict = Depends(current_user)):

    sb = get_sb()
    lessons = (
        sb.table("lesson_progress").select("*").eq("profile_id", user["profile_id"]).execute().data or []
    )
    tests = (
        sb.table("test_submissions").select("*").eq("profile_id", user["profile_id"]).execute().data or []
    )
    started = {row["course_id"] for row in lessons if row.get("course_id")}
    clicks = (
        sb.table("click_events")
        .select("target_id")
        .eq("profile_id", user["profile_id"])
        .eq("event", "start_course")
        .execute()
        .data
        or []
    )
    for row in clicks:
        if row.get("target_id"):
            started.add(row["target_id"])
    return {"lessons": lessons, "tests": tests, "started_courses": sorted(started)}


```

### `complete_lesson`

```python
@router.post("/progress/lessons/complete")
def complete_lesson(body: CompleteLessonBody, user: dict = Depends(current_user)):

    sb = get_sb()
    lesson = sb_one(sb.table("lessons").select("*").eq("id", body.lesson_id))
    if not lesson:
        raise HTTPException(404, "Lesson not found")

    # Sequential gating within chapter: previous lesson must be complete
    siblings = (
        sb.table("lessons")
        .select("id,order")
        .eq("chapter_id", lesson["chapter_id"])
        .order("order")
        .execute()
        .data
        or []
    )
    idx = next((i for i, s in enumerate(siblings) if s["id"] == body.lesson_id), 0)
    if idx > 0:
        prev_id = siblings[idx - 1]["id"]
        prev = sb_one(
            sb.table("lesson_progress")
            .select("id")
            .eq("profile_id", user["profile_id"])
            .eq("course_id", body.course_id)
            .eq("lesson_id", prev_id)
        )
        if not prev:
            raise HTTPException(403, "Complete the previous lesson first.")

    existing = sb_one(
        sb.table("lesson_progress")
        .select("*")
        .eq("profile_id", user["profile_id"])
        .eq("course_id", body.course_id)
        .eq("lesson_id", body.lesson_id)
```

### `course_progress`

```python
@router.get("/progress/course/{course_id}")
def course_progress(course_id: str, user: dict = Depends(current_user)):

    """Return unlock map: lessons sequential; next chapter unlocks when prior chapter lessons done; tests optional."""
    sb = get_sb()
    chapters = (
        sb.table("chapters").select("*").eq("course_id", course_id).order("order").execute().data or []
    )
    progress = (
        sb.table("lesson_progress")
        .select("lesson_id")
        .eq("profile_id", user["profile_id"])
        .eq("course_id", course_id)
        .execute()
        .data
        or []
    )
    done = {p["lesson_id"] for p in progress}
    result_chapters = []
    prev_chapter_complete = True
    # Resolve assessments attached via chapters.test_id or tests.chapter_id
    chapter_ids = [ch["id"] for ch in chapters]
    tests_by_chapter: dict[str, str] = {}
    if chapter_ids:
        for t in (
            sb.table("tests")
            .select("id,chapter_id,status")
            .in_("chapter_id", chapter_ids)
            .execute()
            .data
            or []
        ):
            if t.get("chapter_id"):
                tests_by_chapter[t["chapter_id"]] = t["id"]

    for ch in chapters:
        unlocked = prev_chapter_complete
```

## `backend/app/routes/storage.py`

### `storage_config`

```python
@router.get("/storage/config")
def storage_config():

    return {
        "configured": store.storage_configured(),
        "bucket": store.BUCKET,
        "region": store.REGION,
        "publicBase": store.public_base_url() if store.storage_configured() else None,
        "maxBytes": MAX_BYTES,
        "acceptsVideo": False,
    }


```

### `list_media`

```python
@router.get("/media")
def list_media(limit: int = Query(100, ge=1, le=200), _admin: dict = Depends(require_admin)):

    if not store.storage_configured():
        return []
    return store.list_objects(limit=limit)


```

### `upload_media`

```python
@router.post("/media/upload")
async def upload_media(
    file: UploadFile = File(...),
    community_id: Optional[str] = Form(None),
    course_id: Optional[str] = Form(None),
    lesson_id: Optional[str] = Form(None),
    _admin: dict = Depends(require_admin),
):

    if not store.storage_configured():
        raise HTTPException(503, "File storage is not configured")
    name = file.filename or "file"
    content_type = file.content_type
    store.assert_not_video(name, content_type)
    data = await file.read()
    if not data:
        raise HTTPException(400, "Empty file")
    if len(data) > MAX_BYTES:
        raise HTTPException(400, "File too large (max 25MB)")
    return store.upload_bytes(
        data,
        filename=name,
        content_type=content_type,
        community_id=community_id or None,
        course_id=course_id or None,
        lesson_id=lesson_id or None,
    )


```

### `delete_media`

```python
@router.delete("/media")
def delete_media(path: str = Query(..., min_length=1), _admin: dict = Depends(require_admin)):

    if not store.storage_configured():
        raise HTTPException(503, "File storage is not configured")
    key = unquote(path).lstrip("/")
    store.delete_object(key)
    return {"ok": True, "path": key}
```

## `backend/app/routes/stubs.py`

### `invites`

```python
@router.get("/invites")
def invites(type: str | None = None):

    return []


```

### `grading_pending`

```python
@router.get("/grading/pending")
def grading_pending():

    return []


```

### `grading_stats`

```python
@router.get("/grading/stats")
def grading_stats():

    return {"pending": 0, "graded": 0}


```

### `settings`

```python
@router.get("/settings")
def settings():

    defaults = {
        "academy_defaults": {
            "new_student_approval": False,
            "auto_enroll": True,
            "teacher_approval": True,
            "lesson_preview": False,
        },
        "language": {"primary": "English", "direction": "LTR", "dates_format": "English (United States)"},
        "roles": {
            "new_student_role": "Student",
            "new_teacher_role": "Teacher",
            "teacher_default_perm": "Standard Teacher",
        },
        "integrations": [
            {"name": "Sentry", "status": "Connected", "desc": "Error monitoring active"},
            {"name": "WhatsApp", "status": "Connected", "desc": "Alerts and messages enabled"},
        ],
        "recent_failures": [
            {
                "id": "rf1",
                "issue": "WhatsApp message delivery failed",
                "desc": "Failed to send message to user",
                "env": "Production",
                "when": "Today, 10:32 AM",
            },
            {
                "id": "rf2",
                "issue": "YouTube video not available",
                "desc": "Video ID not found or removed",
                "env": "Production",
                "when": "Yesterday, 6:15 PM",
            },
            {
                "id": "rf3",
```

### `save_settings`

```python
@router.post("/settings")
def save_settings(payload: dict):

    try:
        sb = get_sb()
        sb.table("academy_settings").upsert({"id": "default", "data": payload}).execute()
    except Exception:
        pass
    return payload


```

### `overview_stats`

```python
@router.get("/overview/stats")
def overview_stats():

    try:
        sb = get_sb()
        communities = sb.table("communities").select("id", count="exact").execute()
        courses = sb.table("courses").select("id", count="exact").execute()
        live = sb.table("live_classes").select("id", count="exact").execute()
        lessons = sb.table("lessons").select("id", count="exact").execute()
        c_count = communities.count or 0
        co_count = courses.count or 0
        live_count = live.count or 0
        lesson_count = lessons.count or 0
    except Exception:
        c_count = co_count = live_count = lesson_count = 0
    return {
        "total_students": 1248,
        "students_this_week": 86,
        "active_courses": co_count,
        "courses_this_week": 2,
        "pending_grading": 56,
        "upcoming_classes": live_count,
        "communities": c_count,
        "courses": co_count,
        "students": 1248,
        "live_classes": live_count,
        "lessons": lesson_count,
        "completion_pct": 68,
        "progress_chart": [
            {"day": "Mon", "value": 12},
            {"day": "Tue", "value": 19},
            {"day": "Wed", "value": 24},
            {"day": "Thu", "value": 18},
            {"day": "Fri", "value": 31},
            {"day": "Sat", "value": 27},
            {"day": "Sun", "value": 35},
        ],
```

### `translate`

```python
@router.post("/translate")
def translate(body: dict):

    texts = body.get("texts") or []
    return {"translations": [""] * len(texts)}
```

## `backend/app/routes/tests.py`

### `list_tests`

```python
@router.get("/tests")
def list_tests():

    return get_sb().table("tests").select("*").execute().data or []


```

### `get_test`

```python
@router.get("/tests/{test_id}")
def get_test(test_id: str):

    sb = get_sb()
    doc = sb_one(sb.table("tests").select("*").eq("id", test_id))
    if not doc:
        raise HTTPException(404, "Test not found")
    questions = (
        sb.table("test_questions").select("*").eq("test_id", test_id).order("order").execute().data or []
    )
    return {**doc, "questions": questions}


```

### `test_context`

```python
@router.get("/tests/{test_id}/context")
def test_context(test_id: str):

    if test_id in ("new", "create"):
        return {
            "test": {
                "id": "new",
                "name": "",
                "description": "",
                "pass_mark": 70,
                "grading_mode": "auto",
                "status": "Draft",
                "questions": [],
            },
            "attachment": {
                "community_id": "",
                "course_id": "",
                "chapter_id": "",
                "lesson_id": "",
            },
        }
    doc = get_test(test_id)
    sb = get_sb()
    chapter_id = doc.get("chapter_id")
    course_id = doc.get("course_id")
    lesson_id = None
    # Prefer chapter that points at this test
    ch = None
    if chapter_id:
        ch = sb_one(sb.table("chapters").select("*").eq("id", chapter_id))
    if not ch:
        ch = sb_one(sb.table("chapters").select("*").eq("test_id", test_id))
        if ch:
            chapter_id = ch["id"]
            course_id = course_id or ch.get("course_id")
    les = sb_one(sb.table("lessons").select("id,chapter_id").eq("test_id", test_id))
    if les:
```

### `save_test`

```python
@router.post("/tests/{test_id}/save")
def save_test(test_id: str, body: SaveBody, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    payload = dict(body.payload or {})
    att = payload.get("attachment") if isinstance(payload.get("attachment"), dict) else {}
    chapter_id = payload.get("chapter_id") or payload.get("chapterId") or att.get("chapter_id") or None
    course_id = payload.get("course_id") or payload.get("courseId") or att.get("course_id") or None
    lesson_id = payload.get("lesson_id") or payload.get("lessonId") or att.get("lesson_id") or None

    if not course_id and chapter_id:
        ch = sb_one(sb.table("chapters").select("course_id").eq("id", chapter_id))
        course_id = (ch or {}).get("course_id")

    if body.action == "publish":
        status = "Published"
    elif body.action == "draft":
        status = "Draft"
    else:
        status = payload.get("status") or "Draft"

    rid = test_id if test_id not in ("new", "create") else f"test-{uuid.uuid4().hex[:10]}"
    row = {
        "id": rid,
        "chapter_id": chapter_id,
        "course_id": course_id,
        "name": payload.get("name") or "Untitled test",
        "name_ar": payload.get("name_ar"),
        "description": payload.get("description") or "",
        "pass_mark": int(payload.get("pass_mark") or 70),
        "grading_mode": payload.get("grading_mode") or payload.get("grading_type") or "auto",
        "status": status,
    }
    existing = sb_one(sb.table("tests").select("id").eq("id", rid))
    if existing:
        sb.table("tests").update(row).eq("id", rid).execute()
    else:
```

### `submit_test`

```python
@router.post("/tests/{test_id}/submit")
def submit_test(test_id: str, body: SubmitBody, user: dict = Depends(current_user)):

    sb = get_sb()
    test = get_test(test_id)
    score, passed, _ = _auto_score(test.get("questions") or [], body.answers or {})
    pass_mark = int(test.get("pass_mark") or 70)
    passed = score >= pass_mark
    row = (
        sb.table("test_submissions")
        .insert(
            {
                "profile_id": user["profile_id"],
                "test_id": test_id,
                "course_id": body.course_id or test.get("course_id"),
                "answers": body.answers or {},
                "score": score,
                "passed": passed,
            }
        )
        .execute()
        .data[0]
    )
    return row
```

## `backend/app/routes/users.py`

### `list_students`

```python
@router.get("/students")
def list_students(_admin: dict = Depends(require_admin)):

    sb = get_sb()
    accounts = _accounts_by_role("student")
    profile_ids = [a["profile_id"] for a in accounts if a.get("profile_id")]
    profiles = _profile_map(profile_ids)

    memberships = []
    if profile_ids:
        memberships = (
            sb.table("community_memberships")
            .select("profile_id,community_id,status")
            .in_("profile_id", profile_ids)
            .execute()
            .data
            or []
        )
    community_ids = list({m["community_id"] for m in memberships if m.get("community_id")})
    communities: dict[str, dict] = {}
    if community_ids:
        for c in (
            sb.table("communities").select("id,name,name_ar").in_("id", community_ids).execute().data or []
        ):
            communities[c["id"]] = c

    out = []
    for acc in accounts:
        pid = acc.get("profile_id")
        if not pid:
            continue
        out.append(_student_row(acc, profiles.get(pid), memberships, communities))
    out.sort(key=lambda r: (r.get("name") or "").lower())
    return out


```

### `delete_student`

```python
@router.delete("/students/{profile_id}")
def delete_student(profile_id: str, _admin: dict = Depends(require_admin)):

    sb = get_sb()
    account = sb_one(
        sb.table("demo_accounts").select("*").eq("profile_id", profile_id).eq("role", "student")
    )
    if not account:
        # Also allow delete by matching profile even if role row missing
        profile = sb_one(sb.table("profiles").select("id").eq("id", profile_id))
        if not profile:
            raise HTTPException(404, "Student not found")
    else:
        sb.table("demo_accounts").delete().eq("profile_id", profile_id).eq("role", "student").execute()

    # Cascades should clear memberships/progress; delete profile explicitly
    sb.table("profiles").delete().eq("id", profile_id).execute()
    return {"ok": True, "id": profile_id}


```

### `list_admins`

```python
@router.get("/admins")
def list_admins(_admin: dict = Depends(require_admin)):

    accounts = _accounts_by_role("admin")
    profile_ids = [a["profile_id"] for a in accounts if a.get("profile_id")]
    profiles = _profile_map(profile_ids)
    out = []
    for acc in accounts:
        pid = acc.get("profile_id")
        profile = profiles.get(pid) if pid else None
        name = (profile or {}).get("display_name") or (acc.get("email") or "").split("@")[0]
        out.append(
            {
                "id": pid,
                "email": (profile or {}).get("email") or acc.get("email"),
                "name": name,
                "role": "admin",
                "created_at": (profile or {}).get("created_at") or acc.get("created_at"),
            }
        )
    out.sort(key=lambda r: (r.get("name") or "").lower())
    return out


```

### `delete_admin`

```python
@router.delete("/admins/{profile_id}")
def delete_admin(profile_id: str, admin: dict = Depends(require_admin)):

    if str(admin.get("profile_id")) == str(profile_id):
        raise HTTPException(400, "You cannot delete your own admin account")
    sb = get_sb()
    account = sb_one(
        sb.table("demo_accounts").select("*").eq("profile_id", profile_id).eq("role", "admin")
    )
    if not account:
        raise HTTPException(404, "Admin not found")
    sb.table("demo_accounts").delete().eq("profile_id", profile_id).eq("role", "admin").execute()
    sb.table("profiles").delete().eq("id", profile_id).execute()
    return {"ok": True, "id": profile_id}


# Keep empty teachers list so old CMS calls don't 500
```

### `list_teachers`

```python
@router.get("/teachers")
def list_teachers(_admin: dict = Depends(require_admin)):

    return []
```
