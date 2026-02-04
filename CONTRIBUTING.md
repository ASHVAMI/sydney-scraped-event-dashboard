# Contributing to Sydney Events Aggregator

Thank you for your interest in contributing to the Sydney Events Aggregator! This document provides guidelines and instructions for contributing.

## Code of Conduct

- Be respectful and inclusive
- Provide constructive feedback
- Focus on what is best for the community
- Show empathy towards other community members

## How to Contribute

### Reporting Bugs

If you find a bug, please create an issue with:
- Clear, descriptive title
- Steps to reproduce the bug
- Expected behavior vs actual behavior
- Screenshots if applicable
- Browser/environment information

### Suggesting Features

Feature suggestions are welcome! Please:
- Check if the feature has already been requested
- Provide clear use case and rationale
- Include mockups or examples if possible

### Code Contributions

1. **Fork the Repository**
   ```bash
   git clone https://github.com/yourusername/sydney-events-aggregator.git
   cd sydney-events-aggregator
   ```

2. **Create a Branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

3. **Make Your Changes**
   - Follow the existing code style
   - Write clean, readable code
   - Add comments for complex logic
   - Update documentation as needed

4. **Test Your Changes**
   ```bash
   npm run build
   npm run dev
   ```

5. **Commit Your Changes**
   ```bash
   git add .
   git commit -m "Add: brief description of changes"
   ```

   Commit message format:
   - `Add:` for new features
   - `Fix:` for bug fixes
   - `Update:` for changes to existing features
   - `Refactor:` for code refactoring
   - `Docs:` for documentation changes

6. **Push to Your Fork**
   ```bash
   git push origin feature/your-feature-name
   ```

7. **Create Pull Request**
   - Go to the original repository
   - Click "New Pull Request"
   - Select your branch
   - Fill in the PR template
   - Link related issues

## Development Guidelines

### Code Style

- Use TypeScript for type safety
- Follow React best practices
- Use functional components with hooks
- Keep components small and focused
- Use meaningful variable names

### Component Structure

```typescript
// Imports
import { useState } from 'react';

// Types/Interfaces
interface ComponentProps {
  // ...
}

// Component
export function Component({ prop }: ComponentProps) {
  // State
  const [state, setState] = useState();

  // Effects
  useEffect(() => {
    // ...
  }, []);

  // Handlers
  const handleAction = () => {
    // ...
  };

  // Render
  return (
    <div>
      {/* ... */}
    </div>
  );
}
```

### File Organization

- Components in `src/components/`
- Pages in `src/pages/`
- Utilities in `src/lib/`
- Types with components or in `src/types/`

### Database Changes

For database schema changes:

1. Create a new migration file
2. Use descriptive names: `add_field_to_table`
3. Include rollback strategy
4. Test thoroughly before committing
5. Update types in `src/lib/supabase.ts`

### Adding Event Sources

To add a new event source:

1. Create scraping function in `supabase/functions/scrape-events/index.ts`
2. Follow the `ScrapedEvent` interface
3. Handle errors gracefully
4. Add source to documentation
5. Test with real data

Example:
```typescript
async function scrapeNewSource(): Promise<ScrapedEvent[]> {
  try {
    // Fetch data
    const response = await fetch('https://api.example.com/events');
    const data = await response.json();

    // Transform to standard format
    return data.events.map(event => ({
      title: event.name,
      date_time: event.start_date,
      venue_name: event.venue,
      // ... other fields
      source_name: 'New Source',
      source_url: event.url,
      source_event_id: event.id,
    }));
  } catch (error) {
    console.error('Error scraping new source:', error);
    return [];
  }
}
```

## Testing

Before submitting a PR:

- [ ] Code builds without errors
- [ ] No console errors in browser
- [ ] All features work as expected
- [ ] Responsive design works on mobile
- [ ] No broken links
- [ ] Database migrations work
- [ ] Edge functions deploy successfully

## Documentation

Update documentation when:
- Adding new features
- Changing existing behavior
- Adding configuration options
- Modifying setup process

Documentation files:
- `README.md` - Main documentation
- `SETUP.md` - Setup instructions
- `CONTRIBUTING.md` - This file
- Code comments for complex logic

## Review Process

1. Maintainer reviews PR
2. Feedback provided if needed
3. Changes requested or approved
4. PR merged to main branch
5. Contributor credited in release notes

## Getting Help

- Open a discussion on GitHub
- Ask in pull request comments
- Check existing issues and documentation

## Recognition

Contributors will be:
- Listed in release notes
- Credited in README (for significant contributions)
- Given attribution in commit history

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

---

Thank you for contributing to make Sydney Events Aggregator better!
