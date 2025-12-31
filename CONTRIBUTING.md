# Contributing to Digital Watermarking System

Thank you for your interest in contributing! This document provides guidelines for contributing to this project.

## Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Focus on constructive feedback
- Help others learn

## How to Contribute

### Reporting Bugs

1. Check if the bug has already been reported
2. Use the bug report template
3. Include:
   - Clear description
   - Steps to reproduce
   - Expected vs actual behavior
   - Screenshots if applicable
   - Browser/OS information

### Suggesting Enhancements

1. Check existing feature requests
2. Provide clear use case
3. Explain expected behavior
4. Consider implementation challenges

### Pull Requests

1. **Fork the repository**
2. **Create a feature branch**
   ```bash
   git checkout -b feature/AmazingFeature
   ```

3. **Make your changes**
   - Follow coding standards
   - Add tests if applicable
   - Update documentation

4. **Commit your changes**
   ```bash
   git commit -m "Add amazing feature"
   ```

5. **Push to your fork**
   ```bash
   git push origin feature/AmazingFeature
   ```

6. **Open a Pull Request**

## Coding Standards

### JavaScript

```javascript
// Use modern ES6+ syntax
const calculatePSNR = (original, modified) => {
  // Implementation
};

// Clear function names
function embedWatermarkIntoImage(cover, watermark) {
  // Implementation
}

// Comprehensive documentation
/**
 * Calculate PSNR between two images
 * @param {Uint8ClampedArray} original - Original image data
 * @param {Uint8ClampedArray} modified - Modified image data
 * @returns {number} PSNR value in dB
 */
```

### File Organization

```
js/
├── core/           # Core engine
├── algorithms/     # Watermarking algorithms
├── utils/          # Utility functions
├── services/       # Services (storage, logging)
└── controllers/    # UI controllers
```

### Naming Conventions

- **Files**: `kebab-case.js`
- **Classes**: `PascalCase`
- **Functions**: `camelCase`
- **Constants**: `UPPER_SNAKE_CASE`
- **Private methods**: `_privateMethod`

### Documentation

- Document all public APIs
- Include usage examples
- Explain complex algorithms
- Add inline comments for clarity

## Testing

```javascript
// Example test structure
describe('LSB Algorithm', () => {
  it('should embed watermark correctly', () => {
    const lsb = new LSBAlgorithm();
    const result = lsb.embed(cover, watermark, 512, 512);
    expect(result.data).toBeDefined();
  });
});
```

## Commit Messages

Use conventional commit format:

```
feat: add DCT watermarking algorithm
fix: resolve PSNR calculation bug
docs: update API documentation
style: format code with prettier
refactor: simplify encryption logic
test: add unit tests for metrics
chore: update dependencies
```

## Review Process

1. Code review by maintainers
2. CI/CD checks must pass
3. Documentation updated
4. Tests added/updated
5. No merge conflicts

## Project Structure

Understanding the architecture:

```
Core Engine
    ↓
Algorithms (LSB, DCT, DWT)
    ↓
Services (Storage, Logging, Auth)
    ↓
Controllers (UI, Embed, Extract)
    ↓
View (HTML/CSS)
```

## Priority Areas

Current focus areas:

1. **Algorithm Optimization**
   - Performance improvements
   - Memory efficiency
   - Quality enhancement

2. **User Experience**
   - Better error messages
   - Progress indicators
   - Mobile optimization

3. **Documentation**
   - More examples
   - Tutorial videos
   - API references

4. **Testing**
   - Unit test coverage
   - Integration tests
   - Performance benchmarks

## Questions?

- Open an issue for questions
- Join our discussion forum
- Contact maintainers

## License

By contributing, you agree that your contributions will be licensed under the MIT License.

## Recognition

Contributors will be:
- Listed in CONTRIBUTORS.md
- Credited in release notes
- Mentioned in documentation

Thank you for making this project better! 🙏
