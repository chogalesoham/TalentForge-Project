# TalentForge Backend API

## Setup Instructions

### 1. Install Dependencies

```bash
cd backend
npm install
```

### 2. Configure Environment Variables

Edit the `.env` file and update the following:

- `MONGODB_URI`: Your MongoDB connection string
- `JWT_SECRET`: Change to a secure random string
- `PORT`: (Optional) Change if 5000 is already in use

### 3. Start MongoDB

Make sure MongoDB is running on your system:

```bash
# macOS (with Homebrew)
brew services start mongodb-community

# Windows (if installed as service)
net start MongoDB

# Linux (Ubuntu)
sudo systemctl start mongod

# Or use MongoDB Atlas (cloud) - update MONGODB_URI in .env
```

### 4. Run the Server

```bash
# Development mode (with nodemon)
npm run dev

# Production mode
npm start
```

The server will run on `http://localhost:5000`

## API Endpoints

### Authentication Routes

#### 1. Signup

- **URL**: `POST /api/auth/signup`
- **Body**:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "1234567890",
  "password": "password123",
  "role": "applicant",
  "skills": "React, Node.js, MongoDB"
}
```

- **Response**:

```json
{
  "success": true,
  "message": "User registered successfully",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "applicant",
    "skills": ["React", "Node.js", "MongoDB"],
    "companyName": ""
  }
}
```

#### 2. Login

- **URL**: `POST /api/auth/login`
- **Body**:

```json
{
  "email": "john@example.com",
  "password": "password123",
  "role": "applicant"
}
```

- **Response**:

```json
{
  "success": true,
  "message": "Login successful",
  "token": "jwt_token_here",
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "applicant",
    "skills": ["React", "Node.js", "MongoDB"],
    "companyName": ""
  }
}
```

#### 3. Get Current User

- **URL**: `GET /api/auth/me`
- **Headers**:
  - `Authorization: Bearer <token>`
- **Response**:

```json
{
  "success": true,
  "user": {
    "id": "user_id",
    "name": "John Doe",
    "email": "john@example.com",
    "phone": "1234567890",
    "role": "applicant",
    "skills": ["React", "Node.js", "MongoDB"],
    "companyName": ""
  }
}
```

## Testing with Thunder Client / Postman

1. Create a new request
2. Set method to POST
3. Enter URL: `http://localhost:5000/api/auth/signup`
4. Go to Body tab → JSON
5. Paste the sample body from above
6. Click Send

## Database Schema

### User Model

```javascript
{
  name: String (required, 2-100 chars),
  email: String (required, unique, valid email),
  phone: String (required, min 10 digits),
  password: String (required, min 6 chars, hashed),
  role: String (required, 'applicant' | 'recruiter'),
  skills: [String] (array of skills),
  companyName: String (for recruiters),
  createdAt: Date (auto),
  updatedAt: Date (auto)
}
```

## Security Features

- ✅ Password hashing with bcryptjs
- ✅ JWT authentication
- ✅ Input validation
- ✅ Role-based access
- ✅ Password not returned in responses
- ✅ CORS enabled for frontend
