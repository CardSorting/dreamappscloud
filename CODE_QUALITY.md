# Code Quality Guidelines

This document outlines the code quality standards and tools used in this project to ensure consistent, maintainable, and high-quality code.

## Overview

Our code quality approach is built on three pillars:

1. **Type Safety** - TypeScript with strict configuration
2. **Code Style** - Prettier for consistent formatting
3. **Code Quality** - ESLint for best practices and error prevention

## Tools and Configuration

### TypeScript

- **Configuration**: `tsconfig.json`
- **Strict Mode**: Enabled with additional strict checks
- **Key Features**:
  - `exactOptionalPropertyTypes: true` - Prevents undefined assignment to optional properties
  - `noUncheckedIndexedAccess: true` - Requires explicit checks for array/object access
  - `noImplicitReturns: true` - Ensures all code paths return a value
  - `strictNullChecks: true` - Prevents null/undefined errors

### Prettier

- **Configuration**: `.prettierrc`
- **Purpose**: Consistent code formatting across the project
- **Key Settings**:
  - Single quotes for strings
  - Semicolons required
  - 2-space indentation
  - 80 character line width
  - Trailing commas in ES5

### ESLint

- **Configuration**: `eslint.config.js`
- **Purpose**: Code quality, best practices, and error prevention
- **Key Rule Categories**:
  - TypeScript-specific rules
  - React/Next.js best practices
  - Accessibility (a11y) rules
  - General JavaScript/ES6 rules
  - Import/export rules

## Development Workflow

### Pre-commit Hooks

- **Husky**: Manages Git hooks
- **lint-staged**: Runs linters only on staged files
- **Pre-commit Process**:
  1. ESLint fixes
  2. Prettier formatting
  3. TypeScript type checking

### Available Scripts

```bash
# Development
npm run dev                 # Start development server
npm run dev:clean          # Start dev server with cleanup

# Code Quality
npm run lint               # Run ESLint
npm run lint:fix           # Run ESLint with auto-fix
npm run lint:check         # Run ESLint with zero warnings allowed
npm run type-check         # Run TypeScript type checking
npm run type-check:watch   # Run TypeScript type checking in watch mode
npm run format             # Format code with Prettier
npm run format:check       # Check if code is formatted correctly

# Combined Quality Checks
npm run quality            # Run all quality checks (type-check + lint + format)
npm run quality:fix        # Fix all fixable issues (lint + format)

# Pre-commit
npm run pre-commit         # Run lint-staged (used by Husky)
```

## Code Standards

### TypeScript Best Practices

1. **Use explicit types** when the type isn't obvious
2. **Prefer interfaces over types** for object shapes
3. **Use type imports** for better tree-shaking:
   ```typescript
   import type { User } from './types';
   ```
4. **Handle optional properties correctly**:

   ```typescript
   // Good
   const user: User = { id: '1', name: 'John' };

   // Bad (with exactOptionalPropertyTypes: true)
   const user: User = { id: '1', name: 'John', email: undefined };
   ```

### React/Next.js Best Practices

1. **Use functional components** with hooks
2. **Prefer named exports** over default exports
3. **Use proper prop types** with TypeScript interfaces
4. **Handle loading and error states** appropriately
5. **Use Next.js Image component** instead of img tags
6. **Implement proper accessibility** attributes

### Code Style Guidelines

1. **Use meaningful variable names**
2. **Prefer const over let** when possible
3. **Use template literals** for string interpolation
4. **Use object destructuring** for cleaner code
5. **Avoid nested ternary operators**
6. **Use early returns** to reduce nesting

### Accessibility Guidelines

1. **Always provide alt text** for images
2. **Use semantic HTML elements**
3. **Ensure proper heading hierarchy**
4. **Provide keyboard navigation support**
5. **Use ARIA attributes** when necessary
6. **Test with screen readers**

## VS Code Setup

### Recommended Extensions

- Prettier - Code formatter
- ESLint - JavaScript/TypeScript linter
- Tailwind CSS IntelliSense - Tailwind CSS support
- TypeScript Importer - Auto-import TypeScript modules
- Auto Rename Tag - Automatically rename paired HTML/JSX tags
- Path Intellisense - Autocomplete filenames

### Settings

The project includes VS Code settings in `.vscode/settings.json` that:

- Enable format on save
- Configure ESLint integration
- Set up TypeScript preferences
- Configure Tailwind CSS support
- Set up file associations

## Continuous Integration

### Pre-commit Checks

Every commit automatically runs:

1. ESLint with auto-fix
2. Prettier formatting
3. TypeScript type checking

### Build Process

The build process includes:

1. TypeScript compilation
2. ESLint validation
3. Next.js build optimization

## Troubleshooting

### Common Issues

1. **TypeScript errors with optional properties**:
   - Use conditional spreading: `...(condition && { prop: value })`
   - Omit properties entirely instead of setting to undefined

2. **ESLint import errors**:
   - Use type imports: `import type { Type } from './module'`
   - Check import order and grouping

3. **Prettier conflicts with ESLint**:
   - ESLint config includes `eslint-config-prettier` to disable conflicting rules

### Getting Help

1. Check the console for specific error messages
2. Run `npm run quality` to see all issues at once
3. Use `npm run quality:fix` to auto-fix what's possible
4. Refer to TypeScript and ESLint documentation for specific rules

## Contributing

When contributing to this project:

1. **Follow the established patterns** in the codebase
2. **Run quality checks** before committing: `npm run quality`
3. **Fix all linting errors** before submitting PRs
4. **Ensure type safety** - no TypeScript errors
5. **Test your changes** thoroughly
6. **Update documentation** if needed

## Maintenance

### Regular Tasks

- Update dependencies regularly
- Review and update ESLint rules as needed
- Monitor TypeScript strict mode compliance
- Update Prettier configuration if team preferences change

### Performance Monitoring

- Monitor build times and optimize if needed
- Check bundle size impact of new dependencies
- Ensure type checking doesn't slow down development
