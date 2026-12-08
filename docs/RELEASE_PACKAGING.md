# Release Packaging

## Version Convention
- MAJOR.MINOR.PATCH (Semantic Versioning)
- Development: 0.x.0
- Beta: 0.x.0-beta.N
- Release: 1.0.0

## Build Artifacts
| Component | Output | Location |
|-----------|--------|----------|
| Backend | Python wheel | dist/*.whl |
| Web Dashboard | Static files | web-dashboard/dist/ |
| Desktop Agent | EXE/MSI | desktop-agent/dist/ |
| Mobile App | APK/IPA | mobile-app/dist/ |

## Release Process
1. Update version in pyproject.toml
2. Update version in package.json files
3. Run full test suite
4. Generate changelogs
5. Build all artifacts
6. Create GitHub Release
7. Publish to package registries

## CI/CD Pipeline
- [ ] GitHub Actions workflow for tests
- [ ] Automated builds on tag push
- [ ] Security scanning (bandit, npm audit)
- [ ] Code coverage reporting
- [ ] Deployment to PyPI/npm

## Documentation Updates
- [ ] Update API docs (OpenAPI/Swagger)
- [ ] Update README with installation
- [ ] Update architecture diagrams
- [ ] User migration guide if needed