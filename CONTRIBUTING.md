# Contributing to Blockchain Asset Registry

Thank you for your interest in contributing! This document provides guidelines for contributing to this project.

## 🚀 Getting Started

### Prerequisites
- Node.js v18 or higher
- Git
- Basic understanding of Solidity and blockchain

### Setup Development Environment

1. Fork the repository
2. Clone your fork:
   ```bash
   git clone https://github.com/YOUR_USERNAME/blockchain-asset-registry.git
   cd blockchain-asset-registry
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Create a branch for your feature:
   ```bash
   git checkout -b feature/your-feature-name
   ```

## 📝 Development Workflow

### 1. Make Changes
- Write clean, well-commented code
- Follow existing code style
- Add tests for new features
- Update documentation as needed

### 2. Test Your Changes

```bash
# Compile contracts
npm run compile

# Run tests
npm test

# Start local blockchain
npm run node

# Deploy locally
npm run deploy:local

# Test backend
npm run backend
```

### 3. Commit Your Changes

Use clear, descriptive commit messages:

```bash
git add .
git commit -m "feat: add new feature description"
```

#### Commit Message Format
- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `test:` - Test additions or changes
- `refactor:` - Code refactoring
- `style:` - Code style changes
- `chore:` - Maintenance tasks

### 4. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a Pull Request on GitHub.

## 🧪 Testing Guidelines

### Smart Contract Tests
- Write tests for all new contract functions
- Test both success and failure cases
- Include edge cases
- Aim for high code coverage

Example:
```javascript
describe("New Feature", function () {
  it("Should do something correctly", async function () {
    // Test implementation
  });

  it("Should revert when invalid input", async function () {
    await expect(contract.function()).to.be.revertedWith("Error");
  });
});
```

### Backend Tests
- Test API endpoints
- Verify database operations
- Test error handling

## 📚 Documentation

### Code Comments
- Add NatSpec comments to Solidity functions
- Comment complex logic in JavaScript
- Keep comments up to date

### README Updates
- Update README.md if you add new features
- Add new API endpoints to documentation
- Update setup instructions if needed

## 🎨 Code Style

### Solidity
- Follow [Solidity Style Guide](https://docs.soliditylang.org/en/latest/style-guide.html)
- Use descriptive variable names
- Add NatSpec documentation
- Use custom errors for gas efficiency

### JavaScript
- Use ES6+ features
- Use async/await for promises
- Handle errors properly
- Use meaningful variable names

### Formatting
- Indent with 2 spaces
- Use semicolons
- Keep lines under 100 characters
- Add blank lines between logical sections

## 🔍 Code Review Process

### Pull Request Requirements
- [ ] All tests pass
- [ ] Code follows style guidelines
- [ ] Documentation is updated
- [ ] Commit messages are clear
- [ ] No merge conflicts

### Review Checklist
- Code quality and readability
- Test coverage
- Performance implications
- Security considerations
- Documentation completeness

## 🐛 Reporting Bugs

### Before Reporting
1. Check existing issues
2. Verify it's reproducible
3. Test on latest version

### Bug Report Template
```markdown
**Description**
Clear description of the bug

**Steps to Reproduce**
1. Step one
2. Step two
3. Step three

**Expected Behavior**
What should happen

**Actual Behavior**
What actually happens

**Environment**
- OS: [e.g., macOS 13]
- Node.js: [e.g., v18.0.0]
- npm: [e.g., 9.0.0]

**Additional Context**
Any other relevant information
```

## 💡 Feature Requests

### Feature Request Template
```markdown
**Feature Description**
Clear description of the feature

**Use Case**
Why is this feature needed?

**Proposed Solution**
How should it work?

**Alternatives Considered**
Other approaches you've thought about

**Additional Context**
Any other relevant information
```

## 🔒 Security

### Reporting Security Issues
- **DO NOT** open public issues for security vulnerabilities
- Email security concerns privately
- Provide detailed description
- Include steps to reproduce

### Security Best Practices
- Never commit private keys or secrets
- Use environment variables for sensitive data
- Validate all inputs
- Follow smart contract security best practices

## 📋 Pull Request Template

```markdown
## Description
Brief description of changes

## Type of Change
- [ ] Bug fix
- [ ] New feature
- [ ] Breaking change
- [ ] Documentation update

## Testing
- [ ] All tests pass
- [ ] Added new tests
- [ ] Manual testing completed

## Checklist
- [ ] Code follows style guidelines
- [ ] Self-review completed
- [ ] Comments added to complex code
- [ ] Documentation updated
- [ ] No new warnings generated

## Related Issues
Closes #(issue number)
```

## 🤝 Community Guidelines

### Be Respectful
- Be welcoming to newcomers
- Respect different viewpoints
- Accept constructive criticism
- Focus on what's best for the project

### Be Collaborative
- Help others learn
- Share knowledge
- Review pull requests
- Participate in discussions

## 📞 Getting Help

### Resources
- [README.md](./README.md) - Project documentation
- [QUICKSTART.md](./QUICKSTART.md) - Quick start guide
- [GitHub Issues](../../issues) - Ask questions

### Communication
- Use GitHub Issues for bugs and features
- Use Pull Requests for code contributions
- Be patient and respectful

## 🎓 Learning Resources

### Blockchain Development
- [Solidity Documentation](https://docs.soliditylang.org/)
- [Hardhat Documentation](https://hardhat.org/docs)
- [Ethers.js Documentation](https://docs.ethers.org/)

### Best Practices
- [OpenZeppelin Contracts](https://docs.openzeppelin.com/contracts/)
- [Smart Contract Security](https://consensys.github.io/smart-contract-best-practices/)

## 📄 License

By contributing, you agree that your contributions will be licensed under the MIT License.

## 🙏 Thank You!

Your contributions make this project better. Thank you for taking the time to contribute!

---

**Questions?** Open an issue or reach out to the maintainers.
