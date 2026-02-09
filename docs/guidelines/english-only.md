# English-Only Code Policy

## Overview

**CRITICAL PROJECT REQUIREMENT**: All code in this project must use English exclusively for identifiers, comments, and documentation.

This policy is strictly enforced through automated tools and pre-commit hooks.

## Table of Contents

- [Why English-Only?](#why-english-only)
- [What Must Be in English](#what-must-be-in-english)
- [What Can Be in Other Languages](#what-can-be-in-other-languages)
- [Examples](#examples)
- [Enforcement Mechanisms](#enforcement-mechanisms)
- [Common Mistakes](#common-mistakes)
- [How to Fix Violations](#how-to-fix-violations)

## Why English-Only?

### Professional Development Standards

1. **International Collaboration**: English is the universal language of software development
2. **Code Maintainability**: Future developers (who may not speak Hebrew) can understand the code
3. **Open Source Readiness**: Code can be shared with the global community
4. **Industry Best Practices**: All major open-source projects use English
5. **Tool Compatibility**: Many development tools expect ASCII characters

### Technical Benefits

1. **No encoding issues**: ASCII characters work everywhere
2. **Better IDE support**: Auto-complete and refactoring work better with English
3. **Easier debugging**: Stack traces and logs are readable by anyone
4. **Search and navigation**: Easier to search for English terms
5. **Documentation alignment**: Technical documentation is primarily in English

## What Must Be in English

### ✅ Identifiers (Variables, Functions, Classes)

ALL identifiers must use English:

```typescript
// ✅ CORRECT
const userName: string = 'David';
const imageQueue: FaceImage[] = [];
const processingTimeout: number = 60000;

function assignImageToUser(imageId: string, userId: string): void {
  // Implementation
}

class ImageService {
  // Implementation
}

interface IImageRepository {
  // Interface definition
}

enum ImageStatus {
  WAITING = 'waiting',
  PROCESSING = 'processing',
  MATCHED = 'matched',
}

// ❌ WRONG - Hebrew identifiers
const שםמשתמש: string = 'David';
const תורתמונות: FaceImage[] = [];
const זמןתהליך: number = 60000;

function הקצההתמונהלמשתמש(קודתמונה: string, קודמשתמש: string): void {
  // Implementation
}

class שירותתמונות {
  // Implementation
}
```

### ✅ Comments and Documentation

All comments must be in English:

```typescript
// ✅ CORRECT
// Process the next image in the queue
const nextImage = await queueService.dequeue(userId);

/**
 * Assigns an image to a user for processing.
 *
 * @param userId - The unique identifier of the user
 * @returns The assigned image or null if queue is empty
 */
async function assignImage(userId: string): Promise<FaceImage | null> {
  // Check if user already has an image assigned
  if (await hasActiveImage(userId)) {
    throw new Error('User already processing an image');
  }

  // Get next available image
  return await queueService.dequeue(userId);
}

// ❌ WRONG - Hebrew comments
// מעבד את התמונה הבאה בתור
const nextImage = await queueService.dequeue(userId);

/**
 * מקצה תמונה למשתמש לעיבוד
 *
 * @param userId - מזהה ייחודי של המשתמש
 * @returns התמונה שהוקצתה או null אם התור ריק
 */
async function assignImage(userId: string): Promise<FaceImage | null> {
  // בודק אם למשתמש יש כבר תמונה מוקצת
  if (await hasActiveImage(userId)) {
    throw new Error('User already processing an image');
  }

  // מקבל את התמונה הבאה הזמינה
  return await queueService.dequeue(userId);
}
```

### ✅ Commit Messages

Git commit messages must be in English:

```bash
# ✅ CORRECT
git commit -m "feat: add image timeout handling"
git commit -m "fix: prevent duplicate image assignments"
git commit -m "docs: update API documentation"

# ❌ WRONG
git commit -m "תכונה: הוספת טיפול בפסק זמן תמונות"
git commit -m "תיקון: מניעת הקצאות כפולות של תמונות"
```

### ✅ Documentation Files

All documentation must be in English (including README, guides, API docs):

```markdown
<!-- ✅ CORRECT -->
## Image Processing Workflow

This system implements a queue-based image processing workflow.

<!-- ❌ WRONG -->
## תהליך עיבוד תמונות

מערכת זו מיישמת תהליך עיבוד תמונות מבוסס תור.
```

### ✅ Type Definitions

All TypeScript types, interfaces, and enums must use English:

```typescript
// ✅ CORRECT
interface IUser {
  id: string;
  username: string;
  processedImages: number;
}

type ImageAction = 'match' | 'skip' | 'not_match';

enum QueueStatus {
  EMPTY = 'empty',
  PROCESSING = 'processing',
  AVAILABLE = 'available',
}

// ❌ WRONG
interface Iמשתמש {
  id: string;
  שםמשתמש: string;
  תמונותמעובדות: number;
}

type פעולהתמונה = 'התאמה' | 'דילוג' | 'ללאהתאמה';
```

## What Can Be in Other Languages

### ✅ String Literals (User-Facing Text)

User-facing strings CAN be in any language (Hebrew, English, etc.):

```typescript
// ✅ CORRECT - English code, Hebrew content
const welcomeMessage = 'ברוכים הבאים למערכת זיהוי פנים';
const errorMessage = 'שגיאה בטעינת התמונה';

const translations = {
  login: 'התחברות',
  logout: 'התנתקות',
  submit: 'שלח',
};

function displayGreeting(userName: string): string {
  return `שלום ${userName}, איך אתה היום?`;
}

// ❌ WRONG - Hebrew identifier
const הודעתברכה = 'ברוכים הבאים למערכת זיהוי פנים';
```

### ✅ Test Data

Test data content can be in any language:

```typescript
// ✅ CORRECT
const testUser = {
  username: 'david',
  displayName: 'דוד כהן',  // Hebrew display name is OK
  email: 'david@example.com',
};

// ❌ WRONG - Hebrew property names
const testUser = {
  שםמשתמש: 'david',
  שםתצוגה: 'דוד כהן',
  דואל: 'david@example.com',
};
```

### ✅ JSON Data Files (Content Only)

JSON data files can contain Hebrew content, but keys must be English:

```json
// ✅ CORRECT - users.json
{
  "users": [
    {
      "id": "1",
      "username": "david",
      "displayName": "דוד",
      "password": "1234"
    }
  ]
}

// ❌ WRONG - Hebrew keys
{
  "משתמשים": [
    {
      "קוד": "1",
      "שםמשתמש": "david",
      "שםתצוגה": "דוד",
      "סיסמה": "1234"
    }
  ]
}
```

## Examples

### ✅ Correct Examples

#### Example 1: Service Class

```typescript
/**
 * Service responsible for managing the image processing queue.
 */
export class QueueService {
  private readonly logger: ILogger;
  private readonly imageRepository: IImageRepository;

  constructor(imageRepository: IImageRepository, logger: ILogger) {
    this.imageRepository = imageRepository;
    this.logger = logger;
  }

  /**
   * Retrieves the next available image from the queue.
   */
  async getNextImage(userId: string): Promise<FaceImage | null> {
    // Check if user already has an active image
    const activeImage = await this.imageRepository.findActiveByUser(userId);
    if (activeImage) {
      this.logger.warn('User already has active image', { userId });
      return null;
    }

    // Get next waiting image
    const nextImage = await this.imageRepository.findNextWaiting();
    if (!nextImage) {
      this.logger.info('Queue is empty', { userId });
      return null;
    }

    // Assign image to user
    return await this.assignImageToUser(nextImage.id, userId);
  }
}
```

#### Example 2: React Component with Hebrew UI Text

```typescript
import React from 'react';

interface LoginFormProps {
  onSubmit: (username: string, password: string) => void;
  isLoading: boolean;
}

/**
 * Login form component with Hebrew UI text.
 */
export const LoginForm: React.FC<LoginFormProps> = ({ onSubmit, isLoading }) => {
  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    onSubmit(username, password);
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>התחברות למערכת</h2>

      <label>
        שם משתמש:
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="הכנס שם משתמש"
        />
      </label>

      <label>
        סיסמה:
        <input
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="הכנס סיסמה"
        />
      </label>

      <button type="submit" disabled={isLoading}>
        {isLoading ? 'מתחבר...' : 'התחבר'}
      </button>
    </form>
  );
};
```

### ❌ Incorrect Examples

#### Example 1: Hebrew Identifiers

```typescript
// ❌ WRONG - DO NOT DO THIS
export class שירותתור {
  private readonly לוגר: ILogger;
  private readonly מאגרתמונות: IImageRepository;

  constructor(מאגרתמונות: IImageRepository, לוגר: ILogger) {
    this.מאגרתמונות = מאגרתמונות;
    this.לוגר = לוגר;
  }

  async קבלתמונההבאה(קודמשתמש: string): Promise<FaceImage | null> {
    // ❌ Hebrew function name and parameter
    const תמונהפעילה = await this.מאגרתמונות.מצאפעילהלפימשתמש(קודמשתמש);
    if (תמונהפעילה) {
      return null;
    }
    return await this.מאגרתמונות.מצאבאההממתינה();
  }
}
```

#### Example 2: Mixed Hebrew/English Identifiers

```typescript
// ❌ WRONG - DO NOT MIX LANGUAGES
const userשם = 'David';  // Mixed Hebrew/English
const תמונהId = '123';   // Mixed Hebrew/English

function assignתמונה(userId: string): void {  // Mixed Hebrew/English
  // Implementation
}
```

## Enforcement Mechanisms

The project uses multiple layers of enforcement to ensure English-only code:

### 1. ESLint (eslint-plugin-ascii)

ESLint is configured to detect non-ASCII characters in identifiers:

```json
{
  "plugins": ["ascii"],
  "rules": {
    "ascii/valid-name": [
      "error",
      {
        "message": "Use only English (ASCII) characters in identifiers."
      }
    ]
  }
}
```

**When it runs**: During development (in IDE) and on `npm run lint`

**What it catches**:
- Hebrew variable names
- Hebrew function names
- Hebrew class names
- Hebrew interface names

### 2. TypeScript ESLint Naming Convention

Enforces English naming through pattern matching:

```json
{
  "rules": {
    "@typescript-eslint/naming-convention": [
      "error",
      {
        "selector": "default",
        "format": ["camelCase"],
        "filter": {
          "regex": "[^\\x00-\\x7F]",
          "match": false
        }
      }
    ]
  }
}
```

**What it catches**:
- Non-ASCII characters in identifiers
- Incorrect naming conventions (camelCase, PascalCase)

### 3. Pre-Commit Hook (Husky)

Automatically runs before each Git commit:

```bash
# .husky/pre-commit
# Checks for non-ASCII characters in TypeScript files
# Runs ESLint and Prettier on staged files
```

**When it runs**: Before every `git commit`

**What it catches**:
- Non-English code about to be committed
- Code style violations
- Formatting issues

**Result**: Commit is **blocked** if violations are found.

### 4. VS Code Unicode Highlighting

VS Code settings highlight non-ASCII characters:

```json
{
  "editor.unicodeHighlight.nonBasicASCII": true,
  "editor.unicodeHighlight.ambiguousCharacters": true
}
```

**What it does**: Visually highlights Hebrew and other non-ASCII characters in the editor.

## Common Mistakes

### Mistake 1: Transliterated Hebrew

```typescript
// ❌ WRONG - Transliterated Hebrew
const shmMishtamesh = 'David';  // שם משתמש
const torTmunot = [];           // תור תמונות

// ✅ CORRECT - English
const userName = 'David';
const imageQueue = [];
```

### Mistake 2: Abbreviated Hebrew

```typescript
// ❌ WRONG - Abbreviated Hebrew
const משת = await findUser();  // משתמש
const תמ = await getImage();   // תמונה

// ✅ CORRECT - English
const user = await findUser();
const image = await getImage();
```

### Mistake 3: Mixed Language Comments

```typescript
// ❌ WRONG - Mixed Hebrew/English comments
// This function מחזיר את the next image
function getNextImage() { }

// ✅ CORRECT - English only
// This function returns the next image
function getNextImage() { }
```

### Mistake 4: Hebrew in Error Messages (Code)

```typescript
// ❌ WRONG - Hebrew error message in code
throw new Error('שגיאה: המשתמש לא נמצא');

// ✅ CORRECT - English error message
throw new Error('User not found');

// 💡 If you need Hebrew error messages for users, use a translation system:
const errorMessages = {
  USER_NOT_FOUND: 'המשתמש לא נמצא'
};
throw new ApplicationError('USER_NOT_FOUND', errorMessages.USER_NOT_FOUND);
```

## How to Fix Violations

### If ESLint Reports an Error

1. **Identify the violation**:
```bash
$ npm run lint

/src/services/imageService.ts
  10:7  error  Use only English (ASCII) characters in identifiers  ascii/valid-name
```

2. **Locate the problematic code**:
```typescript
const תמונה = await repository.findById(id);  // Line 10
```

3. **Rename to English**:
```typescript
const image = await repository.findById(id);
```

4. **Re-run lint**:
```bash
$ npm run lint
```

### If Pre-Commit Hook Blocks Your Commit

1. **Read the error message**:
```bash
⚠️  Non-ASCII characters found in: src/services/imageService.ts
❌ ERROR: Non-English characters detected in code!
```

2. **Fix the issues** as described above

3. **Stage the fixes**:
```bash
git add src/services/imageService.ts
```

4. **Commit again**:
```bash
git commit -m "fix: rename Hebrew identifiers to English"
```

### Using VS Code Find and Replace

To find all Hebrew identifiers:

1. Open Find and Replace (Ctrl+Shift+H)
2. Enable regex mode
3. Search pattern: `[א-ת]+`
4. Review each match and rename appropriately

**Warning**: Be careful not to replace Hebrew in string literals (user-facing text).

## Quick Reference

### ✅ DO

- Use English for ALL identifiers
- Use English for ALL comments
- Use English for ALL documentation
- Use English for commit messages
- Use descriptive English names (not transliterated Hebrew)
- Keep user-facing strings in original language (Hebrew is OK)

### ❌ DON'T

- Use Hebrew variable names
- Use Hebrew function names
- Use Hebrew class names
- Use Hebrew comments
- Mix Hebrew and English in identifiers
- Use transliterated Hebrew
- Use abbreviated Hebrew

## Summary

**Remember**: Code is written **once** but read **many times**. English-only code ensures that your code can be understood and maintained by developers worldwide, both now and in the future.

This policy is not just a preference—it's a **strict requirement** enforced by automated tools. All violations will prevent commits and must be fixed before code can be merged.

When in doubt, ask: "Can a developer who doesn't speak Hebrew understand this code?" If the answer is no, it needs to be changed.

---

For questions or clarifications about this policy, please refer to:
- [Code Style Guide](../../CODE_STYLE.md)
- [Naming Conventions](./naming-conventions.md)
- [Contributing Guidelines](../../CONTRIBUTING.md)
