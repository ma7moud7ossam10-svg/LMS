# Certificate API

## Issue a Certificate

```http
POST /api/certificates/issue/<course-id>
Authorization: Bearer <student-token>
```

The student must:

- Be authenticated with the `student` role.
- Have an active enrollment.
- Complete every active lesson in the course.

A 100% incomplete course returns `409 Conflict`. Issuing once stores a unique certificate code and later requests return the same certificate.

## List Certificates

```http
GET /api/certificates/me
Authorization: Bearer <student-token>
```

## Get a Certificate

```http
GET /api/certificates/<certificate-id>
Authorization: Bearer <token>
```

## Download a PDF

```http
GET /api/certificates/<certificate-id>/download
Authorization: Bearer <token>
```

The response is a downloadable PDF containing the student name, course title, issue date, and certificate code.

## Public Verification

```http
GET /api/certificates/verify/<certificate-code>
```

The verification endpoint does not require authentication.
