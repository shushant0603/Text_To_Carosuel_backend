# 🏗️ Backend Architecture

## 📁 Folder Structure Explained

```
backend/
├── src/
│   ├── config/           # Configuration files
│   │   ├── database.js   # MongoDB connection
│   │   ├── redis.js      # Redis caching setup
│   │   └── env.js        # Environment variables
│   │
│   ├── controllers/      # Request handlers (business logic)
│   │   ├── auth.controller.js      # Login, signup, logout
│   │   ├── carousel.controller.js  # Carousel CRUD operations
│   │   ├── template.controller.js  # Template management
│   │   ├── export.controller.js    # PDF/Image export
│   │   └── ai.controller.js        # AI text processing
│   │
│   ├── middleware/       # Express middleware
│   │   ├── auth.middleware.js      # JWT verification
│   │   ├── error.middleware.js     # Error handling
│   │   ├── rate-limit.middleware.js # API rate limiting
│   │   └── validate.middleware.js  # Request validation
│   │
│   ├── models/           # MongoDB schemas
│   │   ├── User.model.js           # User schema
│   │   ├── Carousel.model.js       # Carousel schema
│   │   ├── Template.model.js       # Template schema
│   │   └── BrandKit.model.js       # Brand kit schema
│   │
│   ├── routes/           # API routes
│   │   ├── index.js                # Route aggregator
│   │   ├── auth.routes.js          # /api/auth/*
│   │   ├── carousel.routes.js      # /api/carousel/*
│   │   ├── template.routes.js      # /api/template/*
│   │   └── export.routes.js        # /api/export/*
│   │
│   ├── services/         # Business logic services
│   │   ├── carousel.service.js     # Carousel generation logic
│   │   ├── ai.service.js           # OpenAI integration
│   │   ├── image.service.js        # Image generation (Sharp)
│   │   ├── pdf.service.js          # PDF generation (PDFKit)
│   │   └── email.service.js        # Email notifications
│   │
│   ├── utils/            # Helper functions
│   │   ├── response.js             # API response formatter
│   │   ├── validators.js           # Joi/Zod schemas
│   │   ├── constants.js            # App constants
│   │   └── helpers.js              # Misc helpers
│   │
│   └── app.js            # Express app setup
│
├── tests/                # Test files
├── .env.example          # Environment template
├── package.json
└── server.js             # Entry point
```

## 🔄 Request Flow

```
Client Request
      ↓
   server.js (Entry)
      ↓
   app.js (Express Setup)
      ↓
   Middleware Chain
   ├── CORS
   ├── Rate Limiting
   ├── Body Parser
   └── Auth Check
      ↓
   Routes (routes/*.js)
      ↓
   Controller (controllers/*.js)
      ↓
   Service (services/*.js)
      ↓
   Model (models/*.js)
      ↓
   Database (MongoDB)
      ↓
   Response → Client
```

## 🔑 Key Decisions

### 1. Why MVC Pattern?
- **Separation of concerns** - Easy to maintain
- **Testable** - Each layer can be tested independently
- **Scalable** - Easy to add new features

### 2. Why Services Layer?
- Controllers should only handle HTTP
- Business logic stays in services
- Services can be reused across controllers

### 3. Caching Strategy (Redis)
- Template data cached for 24 hours
- User sessions cached
- Rate limiting data stored in Redis

## 🚀 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | /api/auth/register | User signup |
| POST | /api/auth/login | User login |
| POST | /api/carousel/generate | Generate carousel |
| GET | /api/carousel/:id | Get carousel |
| GET | /api/templates | List templates |
| POST | /api/export/pdf | Export as PDF |
| POST | /api/export/images | Export as images |
| POST | /api/ai/generate-hook | AI hook generator |

## 🔧 Environment Variables

```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/carousel
REDIS_URL=redis://localhost:6379
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-xxx
```

## 📝 How to Add New Feature

1. Create model in `models/` (if needed)
2. Create service in `services/`
3. Create controller in `controllers/`
4. Create route in `routes/`
5. Register route in `routes/index.js`
6. Add tests in `tests/`
