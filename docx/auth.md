# Auth API

## Register

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{
  "name": "Ahmed Ali",
  "email": "ahmed@example.com",
  "password": "password123"
}
```

Public registration creates an active `student` account. Passwords must contain at least 8 characters.

## Login

```http
POST /api/auth/login
Content-Type: application/json
```

```json
{
  "email": "ahmed@example.com",
  "password": "password123"
}
```

The response includes a JWT valid for one day.

## Get the Current User

```http
GET /api/auth/me
Authorization: Bearer <token>
```

Returns the authenticated user's id and role.

`POST /api/users/login` remains available as a compatibility alias.
