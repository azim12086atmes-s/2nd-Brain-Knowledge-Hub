# 🤝 Contributing to Knowledge Hub - Second Brain

Thank you for your interest in contributing to Knowledge Hub! This document provides guidelines and instructions for contributing.

---

## 📋 Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Project Structure](#project-structure)
- [Coding Standards](#coding-standards)
- [Commit Guidelines](#commit-guidelines)
- [Pull Request Process](#pull-request-process)
- [Reporting Bugs](#reporting-bugs)
- [Requesting Features](#requesting-features)

---

## 📜 Code of Conduct

By participating in this project, you agree to maintain a respectful and inclusive environment. Please be considerate of others and follow these principles:

- Use welcoming and inclusive language
- Be respectful of differing viewpoints
- Accept constructive criticism gracefully
- Focus on what is best for the community
- Show empathy towards other community members

---

## 🚀 Getting Started

### Prerequisites

Before you begin, ensure you have the following installed:

| Tool | Version | Purpose |
|------|---------|---------|
| Node.js | 18.0.0+ | JavaScript runtime |
| Bun | Latest | Package manager & bundler |
| Git | 2.0.0+ | Version control |

### Fork and Clone

1. Fork the repository on GitHub
2. Clone your fork locally:

```bash
git clone https://github.com/YOUR_USERNAME/knowledge-hub-second-brain.git
cd knowledge-hub-second-brain
```

3. Add the upstream remote:

```bash
git remote add upstream https://github.com/original/knowledge-hub-second-brain.git
```

---

## 🛠️ Development Setup

### Installation

```bash
# Install dependencies
bun install

# Set up the database
bun run db:push

# Start development server
bun run dev
```

### Environment Variables

Create a `.env` file in the root directory:

```env
DATABASE_URL="file:./db/custom.db"
```

### Database Setup

```bash
# Push schema changes
bun run db:push

# Open Prisma Studio to view data
bun run db:studio

# Regenerate Prisma client
bunx prisma generate
```

### Running Tests

```bash
# Run linter
bun run lint

# Type check
bunx tsc --noEmit
```

---

## 📁 Project Structure

Understanding the project structure will help you navigate and contribute effectively:

```
knowledge-hub-second-brain/
├── src/
│   ├── app/                    # Next.js App Router pages and API routes
│   │   ├── page.tsx           # Main application entry point
│   │   ├── layout.tsx         # Root layout with providers
│   │   ├── globals.css        # Global styles
│   │   └── api/               # Backend API routes
│   │       ├── pages/         # Page CRUD operations
│   │       ├── blocks/        # Block CRUD operations
│   │       ├── graph/         # Knowledge graph data
│   │       ├── workspaces/    # Workspace management
│   │       ├── custom-categories/  # Graph categories
│   │       └── saved-subgraphs/    # Saved graph views
│   │
│   ├── components/
│   │   ├── editor/            # Block editor components
│   │   │   ├── Block.tsx      # Individual block component
│   │   │   ├── BlockEditor.tsx # Main editor container
│   │   │   ├── BlockHandle.tsx # Drag handle & actions
│   │   │   ├── SlashCommand.tsx # Slash command menu
│   │   │   ├── TextFormatToolbar.tsx # Formatting toolbar
│   │   │   └── blocks/        # Specific block types
│   │   │
│   │   ├── graph/             # Knowledge graph components
│   │   │   ├── InteractiveKnowledgeGraph.tsx
│   │   │   ├── KnowledgeGraphPanel.tsx
│   │   │   ├── KnowledgeGraphDropdown.tsx
│   │   │   └── NodePreviewPopup.tsx
│   │   │
│   │   ├── layout/            # Layout components
│   │   │   ├── Sidebar.tsx    # Main sidebar
│   │   │   ├── PageTree.tsx   # Page navigation tree
│   │   │   └── MainContent.tsx # Content wrapper
│   │   │
│   │   ├── page/              # Page-specific components
│   │   │   ├── PageHeader.tsx # Page title & actions
│   │   │   ├── CoverImage.tsx # Page cover
│   │   │   └── CoverHeader.tsx
│   │   │
│   │   ├── ui/                # shadcn/ui components
│   │   │   ├── button.tsx
│   │   │   ├── dialog.tsx
│   │   │   ├── dropdown-menu.tsx
│   │   │   └── ... (many more)
│   │   │
│   │   ├── navigation/        # Navigation components
│   │   ├── page-link/         # Wiki-link components
│   │   ├── page-embed/        # Page embed views
│   │   ├── database/          # Database views
│   │   ├── canvas/            # Free-form canvas
│   │   ├── tags/              # Tag management
│   │   └── settings/          # Settings panels
│   │
│   ├── store/                 # Zustand state management
│   │   ├── editorStore.ts     # Editor state
│   │   └── graphStore.ts      # Graph state
│   │
│   ├── hooks/                 # Custom React hooks
│   │   ├── use-toast.ts       # Toast notifications
│   │   └── use-mobile.ts      # Mobile detection
│   │
│   ├── lib/                   # Utilities and helpers
│   │   ├── utils.ts           # General utilities
│   │   ├── db.ts              # Database client
│   │   └── graphSync.ts       # Graph synchronization
│   │
│   └── types/                 # TypeScript type definitions
│       └── index.ts
│
├── prisma/
│   └── schema.prisma          # Database schema
│
├── cli/                       # NPM package for distribution
│   ├── bin/
│   │   ├── knowledge-hub.cjs  # Main CLI entry
│   │   └── update.cjs         # Update manager
│   ├── package.json
│   └── README.md
│
├── docs/                      # Documentation
├── public/                    # Static assets
└── examples/                  # Example code
```

---

## 📏 Coding Standards

### TypeScript

- Use TypeScript for all new files
- Define proper types in `src/types/index.ts`
- Avoid `any` type - use `unknown` if type is truly unknown
- Use interfaces for object shapes, types for unions/primitives

```typescript
// ✅ Good
interface Page {
  id: string;
  title: string;
  blocks: Block[];
}

// ❌ Bad
const page: any = getData();
```

### React Components

- Use functional components with hooks
- Use named exports for components
- Keep components focused and single-purpose
- Extract reusable logic into custom hooks

```typescript
// ✅ Good
export function MyComponent({ title }: MyComponentProps) {
  const [state, setState] = useState(initialState);
  return <div>{title}</div>;
}

// ❌ Bad
export default class MyComponent extends React.Component { ... }
```

### Styling

- Use Tailwind CSS utility classes
- Follow the shadcn/ui patterns for components
- Use CSS variables for theming
- Ensure responsive design with Tailwind breakpoints

```typescript
// ✅ Good
<div className="flex items-center gap-2 p-4 rounded-lg bg-background">
  <span className="text-sm text-muted-foreground">Label</span>
</div>

// ❌ Bad
<div style={{ display: 'flex', padding: '16px' }}>...</div>
```

### File Naming

| Type | Convention | Example |
|------|------------|---------|
| Components | PascalCase | `BlockEditor.tsx` |
| Hooks | camelCase with `use` prefix | `use-toast.ts` |
| Utilities | camelCase | `utils.ts` |
| API Routes | lowercase | `route.ts` |
| Types | PascalCase | `types/index.ts` |

### API Routes

- Use proper HTTP methods (GET, POST, PUT, DELETE)
- Return consistent response format
- Handle errors gracefully
- Validate input with Zod

```typescript
// ✅ Good
export async function GET(request: NextRequest) {
  try {
    const data = await db.page.findMany();
    return NextResponse.json({ data });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch pages' },
      { status: 500 }
    );
  }
}
```

---

## 📝 Commit Guidelines

We follow conventional commits for clear commit history:

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

| Type | Description |
|------|-------------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation changes |
| `style` | Code style changes (formatting, etc.) |
| `refactor` | Code refactoring |
| `perf` | Performance improvements |
| `test` | Adding or updating tests |
| `chore` | Maintenance tasks |

### Examples

```bash
# Feature
feat(editor): add code block syntax highlighting

# Bug fix
fix(graph): resolve node positioning issue

# Documentation
docs(readme): update installation instructions

# Multiple changes
feat(editor): add table block support

- Add table block component
- Implement cell editing
- Add row/column operations

Closes #123
```

---

## 🔄 Pull Request Process

### Before Submitting

1. **Sync with upstream:**
   ```bash
   git fetch upstream
   git checkout main
   git merge upstream/main
   ```

2. **Run quality checks:**
   ```bash
   bun run lint
   bunx tsc --noEmit
   ```

3. **Test your changes:**
   - Manual testing in the browser
   - Verify no regressions

### Submitting

1. Push your branch:
   ```bash
   git push origin feature/your-feature
   ```

2. Open a Pull Request on GitHub

3. Fill in the PR template:
   - Description of changes
   - Related issue numbers
   - Screenshots (if applicable)
   - Testing steps

### PR Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
Steps to test your changes

## Screenshots
If applicable

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Documentation updated
- [ ] No new warnings
```

### Review Process

1. Maintainers will review your PR
2. Address any feedback
3. Once approved, a maintainer will merge

---

## 🐛 Reporting Bugs

### Before Reporting

1. Check existing issues
2. Try to reproduce with the latest version
3. Gather relevant information

### Bug Report Template

```markdown
## Description
Clear description of the bug

## Steps to Reproduce
1. Go to '...'
2. Click on '...'
3. See error

## Expected Behavior
What should happen

## Actual Behavior
What actually happens

## Screenshots
If applicable

## Environment
- OS: [e.g., macOS 14.0]
- Browser: [e.g., Chrome 120]
- Node.js: [e.g., 18.17.0]
- App Version: [e.g., 1.0.0]

## Additional Context
Any other relevant information
```

---

## 💡 Requesting Features

### Feature Request Template

```markdown
## Problem Statement
What problem does this feature solve?

## Proposed Solution
How should this feature work?

## Alternatives Considered
Other solutions you've thought about

## Additional Context
Any other relevant information or examples

## Would you be willing to implement this?
Yes/No - helps us prioritize
```

---

## 🎯 Development Tips

### Hot Reloading

The development server supports hot reloading. Changes to:
- `src/app/**` - Auto-refresh
- `src/components/**` - Hot module replacement
- `prisma/schema.prisma` - Requires `bun run db:push`

### Debugging

```typescript
// Use console.log for quick debugging
console.log('Debug:', data);

// Check dev.log for server logs
// On macOS/Linux
tail -f dev.log
```

### Database

```bash
# View database in Prisma Studio
bun run db:studio

# Reset database (careful!)
bunx prisma migrate reset
```

### Common Issues

| Issue | Solution |
|-------|----------|
| Port 3000 in use | Kill process or change PORT env |
| Prisma errors | Run `bun run db:push` |
| Module not found | Run `bun install` |
| Type errors | Run `bunx prisma generate` |

---

## 📚 Resources

- [Next.js Documentation](https://nextjs.org/docs)
- [Prisma Documentation](https://www.prisma.io/docs)
- [Tailwind CSS](https://tailwindcss.com/docs)
- [shadcn/ui](https://ui.shadcn.com)
- [Zustand](https://github.com/pmndrs/zustand)

---

## 🙏 Thank You!

Your contributions make this project better for everyone. We appreciate your time and effort!

---

<div align="center">

**Questions? Open an issue or join our discussions!**

</div>
