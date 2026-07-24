# 09 — API Reference

Exhaustive endpoint reference generated from the live OpenAPI document captured at `_openapi.json`. All paths are relative to the BFF origin (default `http://localhost:8000`). Frontends call `/api/...` via proxy.

## Conventions

- **Auth**: most mutating CMS routes require `Authorization: Bearer <demo-jwt>` with `role=admin`.
- **Student routes**: Bearer token with `role=student` (or dual-role where allowed).
- **Errors**: FastAPI `HTTPException` → `{ "detail": "..." }`.
- **IDs**: content entities often use string/text ids; profiles/memberships use UUIDs.
- **Publish**: save endpoints accept `action` of `save` | `publish` (and related).

## Component schemas

### Schema `Body_create_and_upload_api_bunny_upload_post`

```json
{
  "properties": {
    "title": {
      "type": "string",
      "title": "Title"
    },
    "file": {
      "type": "string",
      "format": "binary",
      "title": "File"
    }
  },
  "type": "object",
  "required": [
    "title",
    "file"
  ],
  "title": "Body_create_and_upload_api_bunny_upload_post"
}
```

### Schema `Body_upload_media_api_media_upload_post`

```json
{
  "properties": {
    "file": {
      "type": "string",
      "format": "binary",
      "title": "File"
    },
    "community_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Community Id"
    },
    "course_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Course Id"
    },
    "lesson_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Lesson Id"
    }
  },
  "type": "object",
  "required": [
    "file"
  ],
  "title": "Body_upload_media_api_media_upload_post"
}
```

### Schema `Body_upload_video_api_bunny_videos__video_id__upload_post`

```json
{
  "properties": {
    "file": {
      "type": "string",
      "format": "binary",
      "title": "File"
    }
  },
  "type": "object",
  "required": [
    "file"
  ],
  "title": "Body_upload_video_api_bunny_videos__video_id__upload_post"
}
```

### Schema `ClickBody`

```json
{
  "properties": {
    "event": {
      "type": "string",
      "maxLength": 80,
      "minLength": 1,
      "title": "Event"
    },
    "target_type": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 40
        },
        {
          "type": "null"
        }
      ],
      "title": "Target Type"
    },
    "target_id": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 120
        },
        {
          "type": "null"
        }
      ],
      "title": "Target Id"
    },
    "path": {
      "anyOf": [
        {
          "type": "string",
          "maxLength": 400
        },
        {
          "type": "null"
        }
      ],
      "title": "Path"
    },
    "meta": {
      "anyOf": [
        {
          "additionalProperties": true,
          "type": "object"
        },
        {
          "type": "null"
        }
      ],
      "title": "Meta"
    }
  },
  "type": "object",
  "required": [
    "event"
  ],
  "title": "ClickBody"
}
```

### Schema `CompleteLessonBody`

```json
{
  "properties": {
    "course_id": {
      "type": "string",
      "title": "Course Id"
    },
    "lesson_id": {
      "type": "string",
      "title": "Lesson Id"
    }
  },
  "type": "object",
  "required": [
    "course_id",
    "lesson_id"
  ],
  "title": "CompleteLessonBody"
}
```

### Schema `CreateVideoBody`

```json
{
  "properties": {
    "title": {
      "type": "string",
      "minLength": 1,
      "title": "Title"
    },
    "collectionId": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Collectionid"
    }
  },
  "type": "object",
  "required": [
    "title"
  ],
  "title": "CreateVideoBody"
}
```

### Schema `DemoLoginBody`

```json
{
  "properties": {
    "email": {
      "type": "string",
      "minLength": 1,
      "title": "Email"
    },
    "password": {
      "type": "string",
      "minLength": 1,
      "title": "Password"
    },
    "role": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Role"
    }
  },
  "type": "object",
  "required": [
    "email",
    "password"
  ],
  "title": "DemoLoginBody"
}
```

### Schema `HTTPValidationError`

```json
{
  "properties": {
    "detail": {
      "items": {
        "$ref": "#/components/schemas/ValidationError"
      },
      "type": "array",
      "title": "Detail"
    }
  },
  "type": "object",
  "title": "HTTPValidationError"
}
```

### Schema `MePatch`

```json
{
  "properties": {
    "display_name": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Display Name"
    },
    "gender": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Gender"
    },
    "is_convert": {
      "anyOf": [
        {
          "type": "boolean"
        },
        {
          "type": "null"
        }
      ],
      "title": "Is Convert"
    },
    "language": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Language"
    },
    "onboarding_complete": {
      "anyOf": [
        {
          "type": "boolean"
        },
        {
          "type": "null"
        }
      ],
      "title": "Onboarding Complete"
    }
  },
  "type": "object",
  "title": "MePatch"
}
```

### Schema `StatusBody`

```json
{
  "properties": {
    "status": {
      "type": "string",
      "title": "Status"
    }
  },
  "type": "object",
  "required": [
    "status"
  ],
  "title": "StatusBody"
}
```

### Schema `SubmitBody`

```json
{
  "properties": {
    "course_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Course Id"
    },
    "answers": {
      "additionalProperties": true,
      "type": "object",
      "title": "Answers",
      "default": {}
    }
  },
  "type": "object",
  "title": "SubmitBody"
}
```

### Schema `ValidationError`

```json
{
  "properties": {
    "loc": {
      "items": {
        "anyOf": [
          {
            "type": "string"
          },
          {
            "type": "integer"
          }
        ]
      },
      "type": "array",
      "title": "Location"
    },
    "msg": {
      "type": "string",
      "title": "Message"
    },
    "type": {
      "type": "string",
      "title": "Error Type"
    }
  },
  "type": "object",
  "required": [
    "loc",
    "msg",
    "type"
  ],
  "title": "ValidationError"
}
```

### Schema `app__routes__chapters__SaveBody`

```json
{
  "properties": {
    "course_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Course Id"
    },
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

### Schema `app__routes__communities__SaveBody`

```json
{
  "properties": {
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload"
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "required": [
    "payload"
  ],
  "title": "SaveBody"
}
```

### Schema `app__routes__courses__SaveBody`

```json
{
  "properties": {
    "community_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Community Id"
    },
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

### Schema `app__routes__lessons__SaveBody`

```json
{
  "properties": {
    "chapter_id": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Chapter Id"
    },
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

### Schema `app__routes__tests__SaveBody`

```json
{
  "properties": {
    "payload": {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload",
      "default": {}
    },
    "questions": {
      "anyOf": [
        {
          "items": {
            "additionalProperties": true,
            "type": "object"
          },
          "type": "array"
        },
        {
          "type": "null"
        }
      ],
      "title": "Questions"
    },
    "action": {
      "anyOf": [
        {
          "type": "string"
        },
        {
          "type": "null"
        }
      ],
      "title": "Action",
      "default": "save"
    }
  },
  "type": "object",
  "title": "SaveBody"
}
```

## Endpoints

### `GET /api/`

- **operationId**: `root_api__get`
- **tags**: —
- **summary**: Root
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/admins`

- **operationId**: `list_admins_api_admins_get`
- **tags**: users
- **summary**: List Admins
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/admins" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/admins/{profile_id}`

- **operationId**: `delete_admin_api_admins__profile_id__delete`
- **tags**: users
- **summary**: Delete Admin
- **parameters**:
  - `profile_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/admins/{profile_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/auth/demo-login`

- **operationId**: `demo_login_api_auth_demo_login_post`
- **tags**: auth
- **summary**: Demo Login
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/DemoLoginBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/auth/demo-login" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/bunny/config`

- **operationId**: `get_config_api_bunny_config_get`
- **tags**: bunny-stream
- **summary**: Get Config
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/config" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/bunny/statistics`

- **operationId**: `library_statistics_api_bunny_statistics_get`
- **tags**: bunny-stream
- **summary**: Library Statistics
- Bunny Stream analytics — views, watch time, countries, engagement.
- **parameters**:
  - `dateFrom` (query, optional) type=`any` — 
  - `dateTo` (query, optional) type=`any` — 
  - `hourly` (query, optional) type=`boolean` — 
  - `videoGuid` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/statistics" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/bunny/upload`

- **operationId**: `create_and_upload_api_bunny_upload_post`
- **tags**: bunny-stream
- **summary**: Create And Upload
- Create a video object then upload the binary in one step.
- **requestBody**:
  - content-type: `multipart/form-data`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/Body_create_and_upload_api_bunny_upload_post"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/bunny/upload" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/bunny/videos`

- **operationId**: `list_videos_api_bunny_videos_get`
- **tags**: bunny-stream
- **summary**: List Videos
- **parameters**:
  - `page` (query, optional) type=`integer` — 
  - `itemsPerPage` (query, optional) type=`integer` — 
  - `search` (query, optional) type=`string` — 
  - `orderBy` (query, optional) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/videos" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/bunny/videos`

- **operationId**: `create_video_api_bunny_videos_post`
- **tags**: bunny-stream
- **summary**: Create Video
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/CreateVideoBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/bunny/videos" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `DELETE /api/bunny/videos/{video_id}`

- **operationId**: `delete_video_api_bunny_videos__video_id__delete`
- **tags**: bunny-stream
- **summary**: Delete Video
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/bunny/videos/{video_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/bunny/videos/{video_id}`

- **operationId**: `get_video_api_bunny_videos__video_id__get`
- **tags**: bunny-stream
- **summary**: Get Video
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/videos/{video_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/bunny/videos/{video_id}/play`

- **operationId**: `play_info_api_bunny_videos__video_id__play_get`
- **tags**: bunny-stream
- **summary**: Play Info
- Public play URLs for embed (no secret keys).
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/bunny/videos/{video_id}/play" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/bunny/videos/{video_id}/upload`

- **operationId**: `upload_video_api_bunny_videos__video_id__upload_post`
- **tags**: bunny-stream
- **summary**: Upload Video
- **parameters**:
  - `video_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `multipart/form-data`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/Body_upload_video_api_bunny_videos__video_id__upload_post"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/bunny/videos/{video_id}/upload" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/chapters`

- **operationId**: `list_chapters_api_chapters_get`
- **tags**: chapters
- **summary**: List Chapters
- **parameters**:
  - `course_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/chapters" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/chapters/{chapter_id}`

- **operationId**: `delete_chapter_api_chapters__chapter_id__delete`
- **tags**: chapters
- **summary**: Delete Chapter
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/chapters/{chapter_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/chapters/{chapter_id}`

- **operationId**: `get_chapter_api_chapters__chapter_id__get`
- **tags**: chapters
- **summary**: Get Chapter
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/chapters/{chapter_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/chapters/{chapter_id}/context`

- **operationId**: `chapter_context_api_chapters__chapter_id__context_get`
- **tags**: chapters
- **summary**: Chapter Context
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
  - `course_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/chapters/{chapter_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/chapters/{chapter_id}/save`

- **operationId**: `save_chapter_api_chapters__chapter_id__save_post`
- **tags**: chapters
- **summary**: Save Chapter
- **parameters**:
  - `chapter_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__chapters__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/chapters/{chapter_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/communities`

- **operationId**: `list_communities_api_communities_get`
- **tags**: communities
- **summary**: List Communities
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/communities" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/communities/{community_id}`

- **operationId**: `delete_community_api_communities__community_id__delete`
- **tags**: communities
- **summary**: Delete Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/communities/{community_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/communities/{community_id}`

- **operationId**: `get_community_api_communities__community_id__get`
- **tags**: communities
- **summary**: Get Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/communities/{community_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/communities/{community_id}/context`

- **operationId**: `community_context_api_communities__community_id__context_get`
- **tags**: communities
- **summary**: Community Context
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/communities/{community_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/communities/{community_id}/join`

- **operationId**: `join_community_api_communities__community_id__join_post`
- **tags**: communities
- **summary**: Join Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/communities/{community_id}/join" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/communities/{community_id}/save`

- **operationId**: `save_community_api_communities__community_id__save_post`
- **tags**: communities
- **summary**: Save Community
- **parameters**:
  - `community_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__communities__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/communities/{community_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/courses`

- **operationId**: `list_courses_api_courses_get`
- **tags**: courses
- **summary**: List Courses
- **parameters**:
  - `community_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/courses" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/courses/{course_id}`

- **operationId**: `delete_course_api_courses__course_id__delete`
- **tags**: courses
- **summary**: Delete Course
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/courses/{course_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/courses/{course_id}`

- **operationId**: `get_course_api_courses__course_id__get`
- **tags**: courses
- **summary**: Get Course
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/courses/{course_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/courses/{course_id}/context`

- **operationId**: `course_context_api_courses__course_id__context_get`
- **tags**: courses
- **summary**: Course Context
- **parameters**:
  - `course_id` (path, required) type=`string` — 
  - `community_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/courses/{course_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/courses/{course_id}/save`

- **operationId**: `save_course_api_courses__course_id__save_post`
- **tags**: courses
- **summary**: Save Course
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__courses__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/courses/{course_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/events/click`

- **operationId**: `track_click_api_events_click_post`
- **tags**: events
- **summary**: Track Click
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/ClickBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/events/click" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/grading/pending`

- **operationId**: `grading_pending_api_grading_pending_get`
- **tags**: stubs
- **summary**: Grading Pending
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/grading/pending" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/grading/stats`

- **operationId**: `grading_stats_api_grading_stats_get`
- **tags**: stubs
- **summary**: Grading Stats
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/grading/stats" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/health`

- **operationId**: `health_api_health_get`
- **tags**: —
- **summary**: Health
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/health" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/invites`

- **operationId**: `invites_api_invites_get`
- **tags**: stubs
- **summary**: Invites
- **parameters**:
  - `type` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/invites" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/lessons`

- **operationId**: `list_lessons_api_lessons_get`
- **tags**: lessons
- **summary**: List Lessons
- **parameters**:
  - `chapter_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/lessons" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/lessons/{lesson_id}`

- **operationId**: `delete_lesson_api_lessons__lesson_id__delete`
- **tags**: lessons
- **summary**: Delete Lesson
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/lessons/{lesson_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/lessons/{lesson_id}`

- **operationId**: `get_lesson_api_lessons__lesson_id__get`
- **tags**: lessons
- **summary**: Get Lesson
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/lessons/{lesson_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/lessons/{lesson_id}/context`

- **operationId**: `lesson_context_api_lessons__lesson_id__context_get`
- **tags**: lessons
- **summary**: Lesson Context
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
  - `chapter_id` (query, optional) type=`any` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/lessons/{lesson_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/lessons/{lesson_id}/save`

- **operationId**: `save_lesson_api_lessons__lesson_id__save_post`
- **tags**: lessons
- **summary**: Save Lesson
- **parameters**:
  - `lesson_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__lessons__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/lessons/{lesson_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/live-classes`

- **operationId**: `list_live_classes_api_live_classes_get`
- **tags**: live
- **summary**: List Live Classes
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/live-classes" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/live-classes/{class_id}`

- **operationId**: `delete_live_class_api_live_classes__class_id__delete`
- **tags**: live
- **summary**: Delete Live Class
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/live-classes/{class_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/live-classes/{class_id}`

- **operationId**: `get_live_class_api_live_classes__class_id__get`
- **tags**: live
- **summary**: Get Live Class
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/live-classes/{class_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `PUT /api/live-classes/{class_id}`

- **operationId**: `save_live_class_api_live_classes__class_id__put`
- **tags**: live
- **summary**: Save Live Class
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "type": "object",
      "additionalProperties": true,
      "title": "Payload"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X PUT "http://localhost:8000/api/live-classes/{class_id}" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/live-classes/{class_id}/status`

- **operationId**: `update_status_api_live_classes__class_id__status_post`
- **tags**: live
- **summary**: Update Status
- **parameters**:
  - `class_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/StatusBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/live-classes/{class_id}/status" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/me`

- **operationId**: `get_me_api_me_get`
- **tags**: me
- **summary**: Get Me
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/me" -H "Authorization: Bearer $TOKEN"
  ```

---

### `PATCH /api/me`

- **operationId**: `patch_me_api_me_patch`
- **tags**: me
- **summary**: Patch Me
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/MePatch"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X PATCH "http://localhost:8000/api/me" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `DELETE /api/media`

- **operationId**: `delete_media_api_media_delete`
- **tags**: storage
- **summary**: Delete Media
- **parameters**:
  - `path` (query, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/media" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/media`

- **operationId**: `list_media_api_media_get`
- **tags**: storage
- **summary**: List Media
- **parameters**:
  - `limit` (query, optional) type=`integer` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/media" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/media/upload`

- **operationId**: `upload_media_api_media_upload_post`
- **tags**: storage
- **summary**: Upload Media
- **requestBody**:
  - content-type: `multipart/form-data`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/Body_upload_media_api_media_upload_post"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/media/upload" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/overview/stats`

- **operationId**: `overview_stats_api_overview_stats_get`
- **tags**: stubs
- **summary**: Overview Stats
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/overview/stats" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/progress`

- **operationId**: `get_progress_api_progress_get`
- **tags**: progress
- **summary**: Get Progress
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/progress" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/progress/course/{course_id}`

- **operationId**: `course_progress_api_progress_course__course_id__get`
- **tags**: progress
- **summary**: Course Progress
- Return unlock map: lessons sequential; next chapter unlocks when prior chapter lessons done; tests optional.
- **parameters**:
  - `course_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/progress/course/{course_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/progress/lessons/complete`

- **operationId**: `complete_lesson_api_progress_lessons_complete_post`
- **tags**: progress
- **summary**: Complete Lesson
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/CompleteLessonBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/progress/lessons/complete" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/settings`

- **operationId**: `settings_api_settings_get`
- **tags**: stubs
- **summary**: Settings
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/settings" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/settings`

- **operationId**: `save_settings_api_settings_post`
- **tags**: stubs
- **summary**: Save Settings
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "additionalProperties": true,
      "type": "object",
      "title": "Payload"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/settings" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `GET /api/storage/config`

- **operationId**: `storage_config_api_storage_config_get`
- **tags**: storage
- **summary**: Storage Config
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/storage/config" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/students`

- **operationId**: `list_students_api_students_get`
- **tags**: users
- **summary**: List Students
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/students" -H "Authorization: Bearer $TOKEN"
  ```

---

### `DELETE /api/students/{profile_id}`

- **operationId**: `delete_student_api_students__profile_id__delete`
- **tags**: users
- **summary**: Delete Student
- **parameters**:
  - `profile_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X DELETE "http://localhost:8000/api/students/{profile_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/teachers`

- **operationId**: `list_teachers_api_teachers_get`
- **tags**: users
- **summary**: List Teachers
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/teachers" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/tests`

- **operationId**: `list_tests_api_tests_get`
- **tags**: tests
- **summary**: List Tests
- **responses**:
  - `200`: Successful Response
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/tests" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/tests/{test_id}`

- **operationId**: `get_test_api_tests__test_id__get`
- **tags**: tests
- **summary**: Get Test
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/tests/{test_id}" -H "Authorization: Bearer $TOKEN"
  ```

---

### `GET /api/tests/{test_id}/context`

- **operationId**: `test_context_api_tests__test_id__context_get`
- **tags**: tests
- **summary**: Test Context
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X GET "http://localhost:8000/api/tests/{test_id}/context" -H "Authorization: Bearer $TOKEN"
  ```

---

### `POST /api/tests/{test_id}/save`

- **operationId**: `save_test_api_tests__test_id__save_post`
- **tags**: tests
- **summary**: Save Test
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/app__routes__tests__SaveBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/tests/{test_id}/save" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/tests/{test_id}/submit`

- **operationId**: `submit_test_api_tests__test_id__submit_post`
- **tags**: tests
- **summary**: Submit Test
- **parameters**:
  - `test_id` (path, required) type=`string` — 
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "$ref": "#/components/schemas/SubmitBody"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/tests/{test_id}/submit" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---

### `POST /api/translate`

- **operationId**: `translate_api_translate_post`
- **tags**: stubs
- **summary**: Translate
- **requestBody**:
  - content-type: `application/json`
  - schema:
    ```json
    {
      "additionalProperties": true,
      "type": "object",
      "title": "Body"
    }
    ```
- **responses**:
  - `200`: Successful Response
  - `422`: Validation Error
    - `application/json` schema:
      ```json
      {
        "$ref": "#/components/schemas/HTTPValidationError"
      }
      ```
- **example curl**:
  ```bash
  curl -X POST "http://localhost:8000/api/translate" -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{}'
  ```

---
